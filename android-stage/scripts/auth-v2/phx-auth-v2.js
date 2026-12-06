(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  const login = new URL('login/', base);
  const home = new URL('./', base);
  const onLogin = document.body.classList.contains('phx-auth-entry');
  const config = window.PhxAuthConfig;
  const key = 'phx-auth-v2-' + config.projectRef + ':';
  const epochKey = key + 'logout';
  const lock = navigator.locks;
  const getStore = name => {
    try { return window[name]; } catch { return null; }
  };
  const tab = getStore('sessionStorage');
  const local = getStore('localStorage');
  const read = (store, name) => {
    try { return store?.getItem(name) ?? null; } catch { return null; }
  };
  const remove = (store, name) => {
    try { store?.removeItem(name); } catch {}
  };
  function supportsRemember() {
    if (!window.isSecureContext || !lock || !local) return false;
    const probe = key + 'probe-' + crypto.randomUUID();
    try {
      local.setItem(probe, '1');
      local.removeItem(probe);
      return true;
    } catch { return false; }
  }
  const canRemember = supportsRemember();
  const savedKey = key + 'remembered';
  const create = (storage, suffix) => window.PhxWarRoomSession.create({
    request, storage, key: key + suffix
  });
  const temporary = create(tab, 'tab');
  const remembered = create(canRemember ? local : null, 'remembered');
  const recovery = create(tab, 'recovery');
  const atomic = fn => lock ? lock.request(key + 'mutation', fn) : fn();
  const invalid = status => [400, 401, 403].includes(status);
  let mode;
  let epoch = read(local, epochKey);
  const tabEpochKey = key + 'tab-epoch';

  async function request(path, { method = 'GET', body, token, timeout = 12000 } = {}) {
    const headers = { apikey: config.apiKey };
    if (token) headers.Authorization = 'Bearer ' + token;
    if (body) headers['Content-Type'] = 'application/json';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(config.project + path, {
        method, headers, body: body && JSON.stringify(body), cache: 'no-store',
        redirect: 'error', signal: controller.signal
      });
      return { status: response.status, data: await response.json().catch(() => null) };
    } finally { clearTimeout(timer); }
  }

  function active(choose = false) {
    if (read(local, epochKey) !== epoch) return null;
    if (choose && read(tab, tabEpochKey) !== (epoch ?? 'initial')) temporary.clear();
    if (mode === 'tab' || (choose && temporary.restore())) {
      mode = 'tab';
      return temporary;
    }
    if ((mode === 'remembered' || choose) && canRemember && remembered.restore()) {
      mode = 'remembered';
      return remembered;
    }
    return null;
  }

  async function identity(session) {
    let access = await session.token();
    if (!access) return null;
    let result = await request('/auth/v1/user', { token: access });
    if (invalid(result.status)) {
      access = await session.token(true);
      if (!access) return null;
      result = await request('/auth/v1/user', { token: access });
    }
    if (invalid(result.status)) {
      session.clear();
      return null;
    }
    if (result.status !== 200 || typeof result.data?.id !== 'string' || !result.data.id) {
      throw new Error('auth_unavailable');
    }
    return result.data;
  }

  const check = () => atomic(() => {
    const session = active(true);
    return session ? identity(session) : null;
  });
  const token = force => atomic(() => active()?.token(force) ?? null);

  async function signIn(email, password, remember) {
    return atomic(async () => {
      if (read(local, epochKey) !== epoch) throw new Error('auth_unavailable');
      const result = await request('/auth/v1/token?grant_type=password', {
        method: 'POST', body: { email, password }
      });
      if (invalid(result.status)) return false;
      if (result.status !== 200) throw new Error('auth_unavailable');
      if (!temporary.set(result.data)) throw new Error('auth_unavailable');
      try {
        if (!await identity(temporary)) return false;
        tab.setItem(tabEpochKey, epoch ?? 'initial');
        if (JSON.parse(read(tab, key + 'tab'))?.access_token !== temporary.currentToken()) {
          throw new Error('storage_unavailable');
        }
        if (remember && canRemember) {
          if (read(local, savedKey)) throw new Error('device_session_exists');
          const session = JSON.parse(read(tab, key + 'tab'));
          if (!remembered.set(session) || JSON.parse(read(local, savedKey))?.refresh_token !== session.refresh_token) {
            remembered.clear();
            throw new Error('storage_unavailable');
          }
          temporary.clear();
        }
        return true;
      } catch (error) {
        await temporary.signOut();
        throw error;
      }
    });
  }

  async function signOut() {
    return atomic(async () => {
      const session = active(true);
      if (session) await session.token().catch(() => null);
      if (local) {
        try {
          epoch = crypto.randomUUID();
          local.setItem(epochKey, epoch);
        } catch { epoch = read(local, epochKey); }
      }
      const pending = session?.signOut();
      if (session !== temporary) temporary.clear();
      if (session !== remembered && canRemember) {
        if (remembered.restore()) {
          await remembered.token().catch(() => null);
          const revoked = await remembered.signOut();
          return (pending ? await pending : true) && revoked;
        }
      }
      return pending ? pending : true;
    });
  }

  const strings = window.PhxAuthText;
  const languageKey = 'phx-personal-profile-r10';
  function savedLanguage() {
    try {
      const value = JSON.parse(read(local, languageKey))?.language;
      if (Object.hasOwn(strings, value)) return value;
    } catch {}
    return 'en';
  }
  function text(id, language = savedLanguage()) { return strings[language][id]; }
  function translate(node, language = savedLanguage()) {
    for (const element of node.querySelectorAll('[data-auth-text]')) {
      element.textContent = text(element.dataset.authText, language);
    }
  }

  const verifierKey = key + 'recovery-verifier';
  const verifierStore = canRemember ? local : tab;
  function verifier() {
    try {
      const pending = JSON.parse(read(verifierStore, verifierKey));
      if (pending?.expires > Date.now() && typeof pending.value === 'string') return pending.value;
    } catch {}
    remove(verifierStore, verifierKey);
    return null;
  }
  // This flag is enabled by the HTTPS workflow only after a read-only redirect audit.
  const recoveryEnabled = Boolean(config.recoveryRedirect && config.recoveryRedirect === login.href);
  async function sendRecovery(email) {
    const encode = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const value = encode(crypto.getRandomValues(new Uint8Array(32)));
    const challenge = encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
    verifierStore.setItem(verifierKey, JSON.stringify({
      value, expires: Date.now() + 15 * 60 * 1000
    }));
    const result = await request('/auth/v1/recover?redirect_to=' + encodeURIComponent(login.href), {
      method: 'POST', body: { email, code_challenge: challenge, code_challenge_method: 's256' }
    });
    return result.status >= 500 || result.status === 429 ? 'unavailable' : 'sent';
  }

  // The actual authorization remains in Supabase Auth, RLS and the profile endpoint.
  const gate = document.getElementById('phx-auth-gate');
  let gateOperation = 0;
  let timer;
  function showGate(status, retry = false) {
    document.documentElement.dataset.phxLocked = '';
    if (!gate) return;
    translate(gate);
    gate.querySelector('[role=status]').textContent = text(status);
    gate.querySelector('button').hidden = !retry;
  }
  function endAccess(status) {
    ++gateOperation;
    clearTimeout(timer);
    showGate('checking');
    document.dispatchEvent(new Event('phx:auth-ended'));
    if (status) {
      try { tab?.setItem(key + 'notice', status); } catch {}
    }
    location.replace(login);
  }
  let first = true;
  async function guard() {
    const operation = ++gateOperation;
    clearTimeout(timer);
    showGate('checking');
    try {
      const user = await check();
      if (operation !== gateOperation) return;
      if (!user) return endAccess(first ? undefined : 'expired');
      document.dispatchEvent(new CustomEvent('phx:auth-verified', { detail: user }));
      delete document.documentElement.dataset.phxLocked;
      first = false;
      timer = setTimeout(guard, 5 * 60 * 1000);
    } catch {
      if (operation === gateOperation) showGate('unavailable', true);
    }
  }

  window.addEventListener('storage', event => {
    if (event.key !== epochKey || event.newValue === epoch) return;
    temporary.clear();
    if (!onLogin) endAccess('signedOut');
    else location.reload();
  });
  window.PhxAuthV2 = { request, token, check, endAccess };
  if (!onLogin) {
    gate.querySelector('button').addEventListener('click', guard);
    window.addEventListener('pagehide', () => showGate('checking'));
    window.addEventListener('pageshow', event => { if (event.persisted) void guard(); });
    document.addEventListener('DOMContentLoaded', () => {
      const dialog = document.querySelector('#phx-v4-settings-title')?.closest('dialog');
      const select = dialog?.querySelector('#phx-r11-language-select');
      if (dialog && select) {
        const account = document.createElement('section');
        account.className = 'phx-auth-settings';
        account.innerHTML = '<h3 data-auth-text="account"></h3><p data-auth-email></p>' +
          '<p role="status"></p><button type="button" data-auth-text="forgot" hidden></button>' +
          '<button type="button" data-auth-text="signOut"></button>';
        const email = account.querySelector('[data-auth-email]');
        document.addEventListener('phx:auth-verified', event => {
          email.textContent = event.detail.email ?? '';
        });
        document.addEventListener('phx:auth-ended', () => { email.textContent = ''; });
        const resetLink = account.querySelector('[data-auth-text="forgot"]');
        const feedback = account.querySelector('[role=status]');
        resetLink.hidden = !recoveryEnabled;
        resetLink.addEventListener('click', async () => {
          if (!email.textContent) return;
          resetLink.disabled = true;
          const result = await sendRecovery(email.textContent).catch(() => 'unavailable');
          feedback.dataset.authText = result;
          translate(account, select.value);
          resetLink.disabled = false;
        });
        account.querySelector('[data-auth-text="signOut"]').addEventListener('click', async () => {
          ++gateOperation;
          clearTimeout(timer);
          showGate('checking');
          document.dispatchEvent(new Event('phx:auth-ended'));
          const revoked = await signOut().catch(() => false);
          endAccess(revoked ? 'signedOut' : 'localSignOut');
        });
        dialog.append(account);
        select.addEventListener('change', () => translate(account, select.value));
        translate(account, select.value);
      }
      void guard();
    }, { once: true });
    return;
  }

  const form = document.getElementById('phx-sign-in');
  const reset = document.getElementById('phx-reset');
  const language = document.getElementById('phx-auth-language');
  const status = document.getElementById('phx-auth-status');
  const retry = document.getElementById('phx-auth-retry');
  const forgot = document.getElementById('phx-forgot');
  let message = 'checking';
  function report(id) { message = id; status.textContent = text(id, language.value); }
  language.value = savedLanguage();
  function renderLanguage() {
    document.documentElement.lang = language.value;
    document.title = 'PHALANX · ' + text('entry', language.value);
    translate(document, language.value);
    report(message);
    for (const button of document.querySelectorAll('[data-password-toggle]')) {
      const field = document.getElementById(button.getAttribute('aria-controls'));
      button.textContent = text(field.type === 'text' ? 'hide' : 'show', language.value);
    }
  }
  language.addEventListener('change', () => {
    try {
      const profile = JSON.parse(read(local, languageKey)) ?? {};
      local.setItem(languageKey, JSON.stringify({ ...profile, language: language.value }));
    } catch {}
    renderLanguage();
  });
  for (const button of document.querySelectorAll('[data-password-toggle]')) {
    button.addEventListener('click', () => {
      const field = document.getElementById(button.getAttribute('aria-controls'));
      field.type = field.type === 'password' ? 'text' : 'password';
      button.setAttribute('aria-pressed', String(field.type === 'text'));
      renderLanguage();
    });
  }

  const remember = form.elements.remember;
  remember.closest('label').hidden = !canRemember;
  remember.checked = false;
  forgot.hidden = !recoveryEnabled;
  const callback = new URL(location.href);
  const code = callback.searchParams.get('code');
  const callbackPresent = callback.searchParams.has('code') ||
    callback.searchParams.has('error') || Boolean(callback.hash);
  if (callbackPresent) history.replaceState(null, '', login.pathname);
  let callbackPending = code;
  let busy = false;

  async function initialize() {
    form.hidden = true;
    reset.hidden = true;
    retry.hidden = true;
    report('checking');
    try {
      if (callbackPending && recoveryEnabled) {
        const value = verifier();
        if (!value) {
          callbackPending = null;
          form.hidden = false;
          return report('badLink');
        }
        const result = await request('/auth/v1/token?grant_type=pkce', {
          method: 'POST', body: { auth_code: callbackPending, code_verifier: value }
        });
        if (result.status !== 200 && !invalid(result.status)) throw new Error('auth_unavailable');
        callbackPending = null;
        if (verifier() === value) remove(verifierStore, verifierKey);
        if (result.status !== 200 || !recovery.set(result.data)) {
          form.hidden = false;
          return report('badLink');
        }
      }
      if (recovery.restore() && await identity(recovery)) {
        reset.hidden = false;
        return report('choose');
      }
      if (callbackPresent) {
        form.hidden = false;
        return report('badLink');
      }
      if (await check()) return location.replace(home);
      const notice = read(tab, key + 'notice');
      remove(tab, key + 'notice');
      form.hidden = false;
      report(Object.hasOwn(strings.en, notice) ? notice : '');
    } catch {
      retry.hidden = false;
      report('unavailable');
    }
  }
  retry.addEventListener('click', initialize);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    busy = true;
    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    report('signing');
    const password = form.elements.password.value;
    form.elements.password.value = '';
    try {
      if (await signIn(form.elements.email.value.trim(), password, remember.checked)) return location.replace(home);
      report('credentials');
    } catch { report('unavailable'); }
    finally { busy = false; submit.disabled = false; }
  });

  forgot.addEventListener('click', async () => {
    if (busy || !recoveryEnabled || !form.elements.email.reportValidity()) return;
    busy = true;
    forgot.disabled = true;
    try {
      report(await sendRecovery(form.elements.email.value.trim()));
    } catch { report('unavailable'); }
    finally { busy = false; forgot.disabled = false; }
  });

  reset.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const password = reset.elements.password.value;
    if (password !== reset.elements.confirm.value) return report('mismatch');
    busy = true;
    const submit = reset.querySelector('[type=submit]');
    submit.disabled = true;
    try {
      const access = await recovery.token();
      if (!access) {
        reset.reset();
        reset.hidden = true;
        form.hidden = false;
        return report('badLink');
      }
      const result = await request('/auth/v1/user', {
        method: 'PUT', token: access, body: { password }
      });
      if (result.status === 400 || result.status === 422) return report('policy');
      if (result.status !== 200) return report('unavailable');
      reset.reset();
      await recovery.signOut();
      const revoked = await signOut();
      reset.hidden = true;
      form.hidden = false;
      report(revoked ? 'changed' : 'localSignOut');
    } catch { report('unavailable'); }
    finally { busy = false; submit.disabled = false; }
  });
  renderLanguage();
  void initialize();

})();
