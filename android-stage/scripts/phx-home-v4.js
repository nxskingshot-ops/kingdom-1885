(() => {
  'use strict';
  const home = document.getElementById('phx-r6-home');
  const language = document.getElementById('phx-r11-language-select');
  const account = document.querySelector('#phx-war-room-account .phx-live-account');
  const bar = home.querySelector('.phx-home-accountbar');
  const login = bar.querySelector('.phx-home-live-login');
  const dataStatus = bar.querySelector('.phx-home-data-status');
  const pylon = document.getElementById('phx-pylon-modal');
  const approvedRoles = new Set(['administrator', 'operator', 'observer']);

  const translations = {
    command: ['Command Center', 'Kommandozentrale', 'Centre de commandement'],
    pending: ['Integration pending', 'Anbindung offen', 'Intégration en attente'],
    kvkTitle: ['KvK Preparation', 'KvK-Vorbereitung', 'Préparation KvK'],
    kvkSubtitle: ['Strategy & Battle Readiness', 'Strategie & Gefechtsbereitschaft', 'Stratégie et préparation au combat'],
    territoryTitle: ['Territory Control', 'Gebietskontrolle', 'Contrôle territorial'],
    territorySubtitle: ['Outposts & Reports', 'Außenposten & Berichte', 'Avant-postes et rapports'],
    transferTitle: ['Transfer Scouting', 'Transfer-Scouting', 'Prospection des transferts'],
    transferSubtitle: ['Recruitment & Transfers', 'Rekrutierung & Transfers', 'Recrutement et transferts'],
    allianceTitle: ['Alliance Comparison', 'Allianzvergleich', 'Comparaison des alliances'],
    allianceSubtitle: ['Alliance Strength & Rankings', 'Allianzstärke & Ranglisten', 'Puissance et classements des alliances'],
    kingdomTitle: ['Kingdom Scout', 'Königreich-Aufklärung', 'Reconnaissance des royaumes'],
    kingdomSubtitle: ['Kingdom & Opponent Intelligence', 'Königreichs- & Gegneranalyse', 'Analyse des royaumes et des adversaires'],
    playerTitle: ['Player Intelligence', 'Spieleranalyse', 'Renseignement sur les joueurs'],
    playerSubtitle: ['Player Analysis & True Power', 'Spieleranalyse & True Power', 'Analyse des joueurs et True Power'],
    battleTitle: ['Battle Operations', 'Kampfoperationen', 'Opérations de combat'],
    battleSubtitle: ['Rallies, Tactics & Simulations', 'Sammelangriffe, Taktik & Simulationen', 'Ralliements, tactiques et simulations'],
    developmentTitle: ['Development Center', 'Entwicklungszentrum', 'Centre de développement'],
    developmentSubtitle: ['Progression & Optimization', 'Fortschritt & Optimierung', 'Progression et optimisation'],
    settings: ['Settings', 'Einstellungen', 'Paramètres'],
    roleUnverified: ['Role unverified', 'Rolle unbestätigt', 'Rôle non vérifié'],
    roleInactive: ['Inactive', 'Inaktiv', 'Inactif'],
    roleActive: ['Active membership', 'Aktive Mitgliedschaft', 'Adhésion active'],
    close: ['Close', 'Schließen', 'Fermer'],
    atlas: ['Outpost Atlas', 'Außenpostenatlas', 'Atlas des avant-postes'],
    status: ['Account and live data', 'Konto und Live-Daten', 'Compte et données en direct']
  };
  const accountCopy = [
    ['Live profile', 'Live-Profil', 'Profil en direct'],
    ['Sign in for live data', 'Für Live-Daten anmelden', 'Connexion requise pour les données en direct'],
    ['Checking live data', 'Live-Daten werden geprüft', 'Vérification des données en direct'],
    ['Verified live data', 'Verifizierte Live-Daten', 'Données en direct vérifiées'],
    ['Current data unavailable', 'Aktuelle Daten nicht verfügbar', 'Données actuelles indisponibles'],
    ['Live data unavailable', 'Live-Daten nicht verfügbar', 'Données en direct indisponibles'],
    ['Sign in with your PHALANX account.', 'Mit deinem PHALANX-Konto anmelden.', 'Connectez-vous avec votre compte PHALANX.'],
    ['Sign in with your approved PHALANX test account.', 'Mit deinem freigegebenen PHALANX-Testkonto anmelden.', 'Connectez-vous avec votre compte de test PHALANX approuvé.'],
    ['PHALANX email', 'PHALANX-E-Mail', 'E-mail PHALANX'],
    ['Test account email', 'E-Mail des Testkontos', 'E-mail du compte de test'],
    ['Password', 'Passwort', 'Mot de passe'],
    ['Sign in', 'Anmelden', 'Se connecter'],
    ['Sign out', 'Abmelden', 'Se déconnecter'],
    ['Name', 'Name', 'Nom'],
    ['Kingdom', 'Königreich', 'Royaume'],
    ['Alliance', 'Allianz', 'Alliance'],
    ['Player ID', 'Spieler-ID', 'ID du joueur'],
    ['Power', 'Stärke', 'Puissance'],
    ['Captured', 'Erfasst', 'Relevé'],
    ['Checked', 'Geprüft', 'Vérifié'],
    ['Unavailable', 'Nicht verfügbar', 'Indisponible'],
    ['Refresh profile', 'Profil aktualisieren', 'Actualiser le profil'],
    ['Loading own profile…', 'Eigenes Profil wird geladen…', 'Chargement de votre profil…'],
    ['Session expired. Sign in again.', 'Sitzung abgelaufen. Melde dich erneut an.', 'Session expirée. Reconnectez-vous.'],
    ['This account has no verified player access.', 'Dieses Konto hat keinen verifizierten Spielerzugang.', 'Ce compte ne dispose pas d’un accès joueur vérifié.'],
    ['Request limit reached. Try again later.', 'Anfragelimit erreicht. Versuche es später erneut.', 'Limite de requêtes atteinte. Réessayez plus tard.'],
    ['Live profile is temporarily unavailable.', 'Das Live-Profil ist vorübergehend nicht verfügbar.', 'Le profil en direct est temporairement indisponible.'],
    ['Verified profile · MightPulse', 'Verifiziertes Profil · MightPulse', 'Profil vérifié · MightPulse'],
    ['Current values are unavailable. Refresh to check again.', 'Aktuelle Werte fehlen. Aktualisiere das Profil, um erneut zu prüfen.', 'Valeurs actuelles indisponibles. Actualisez le profil pour réessayer.'],
    ['Could not load the live profile. Try again.', 'Live-Profil konnte nicht geladen werden. Versuche es erneut.', 'Impossible de charger le profil en direct. Réessayez.'],
    ['Signing in…', 'Anmeldung läuft…', 'Connexion en cours…'],
    ['Could not sign in with those credentials.', 'Anmeldung mit diesen Zugangsdaten fehlgeschlagen.', 'Connexion impossible avec ces identifiants.'],
    ['Could not sign in with that test account.', 'Anmeldung mit diesem Testkonto fehlgeschlagen.', 'Connexion impossible avec ce compte de test.'],
    ['Sign-in service is unavailable. Try again.', 'Anmeldedienst nicht verfügbar. Versuche es erneut.', 'Service de connexion indisponible. Réessayez.'],
    ['Signed out.', 'Abgemeldet.', 'Déconnexion effectuée.'],
    ['Signed out on this device. Server sign-out could not be confirmed.', 'Auf diesem Gerät abgemeldet. Die Abmeldung am Server ist unbestätigt.', 'Déconnexion effectuée sur cet appareil. La déconnexion du serveur reste non confirmée.']
  ];
  const localeIndex = () => ({ en: 0, de: 1, fr: 2 })[language.value] ?? 0;
  const text = key => translations[key][localeIndex()];
  const translate = (raw, index = localeIndex()) => {
    const row = accountCopy.find(values => values.includes(raw.trim()));
    return row ? raw.replace(raw.trim(), row[index]) : raw;
  };

  const status = document.createElement('span');
  status.className = 'phx-v4-live';
  status.setAttribute('role', 'status');
  dataStatus.hidden = true;
  const role = document.createElement('span');
  role.className = 'phx-v4-role';
  role.setAttribute('role', 'status');
  const roleLabel = document.createElement('span');
  const led = document.createElement('span');
  led.className = 'phx-v4-led';
  led.setAttribute('role', 'img');
  role.append(roleLabel, led);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'phx-v4-settings-trigger';
  settings.innerHTML = '<span class="phx-v4-gear" aria-hidden="true">⚙︎</span><span data-v4-text="settings"></span>';
  const pylonButton = home.querySelector('[data-home-action="pylon"]');
  bar.prepend(pylonButton);
  home.querySelector('.phx-home-nav').hidden = true;
  bar.insertBefore(role, dataStatus);
  bar.append(settings, status);
  bar.setAttribute('role', 'group');
  login.hidden = true;

  const table = document.createElement('div');
  table.className = 'phx-v4-table';
  table.setAttribute('aria-hidden', 'true');
  home.querySelector('.phx-home-hero').after(table);

  // Settings reuses the established account form and session controller.
  const accountOrigin = account.parentElement;
  const dialog = document.createElement('dialog');
  dialog.className = 'phx-v4-settings';
  dialog.innerHTML = '<h2 id="phx-v4-settings-title"></h2><button type="button" class="phx-v4-close"></button>';
  dialog.setAttribute('aria-labelledby', 'phx-v4-settings-title');
  settings.setAttribute('aria-haspopup', 'dialog');
  document.body.append(dialog);
  const close = dialog.querySelector('button');
  close.addEventListener('click', () => dialog.close());
  settings.addEventListener('click', () => {
    dialog.append(account);
    account.hidden = false;
    localizeAccount();
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    translateAccountText(0);
    account.setAttribute('aria-label', 'Live profile');
    accountOrigin.append(account);
    settings.focus();
  });
  window.addEventListener('hashchange', () => {
    if (dialog.open && home.inert) dialog.close();
  });

  function localizeAccount() {
    if (account.parentElement !== dialog) return;
    const label = text('settings');
    dialog.lang = language.value;
    dialog.querySelector('h2').textContent = label;
    close.textContent = text('close');
    account.setAttribute('aria-label', text('status'));
    translateAccountText();
  }

  function translateAccountText(index) {
    const walker = document.createTreeWalker(account, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement.closest('dd:not(:has(time))') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) {
      const current = walker.currentNode;
      const translated = translate(current.nodeValue, index);
      if (current.nodeValue !== translated) current.nodeValue = translated;
    }
  }

  let membership = null;
  let expirationTimer;
  function showRole() {
    clearTimeout(expirationTimer);
    const expires = membership?.expires_at === null ? Infinity : Date.parse(membership?.expires_at);
    const key = membership?.role === 'admin' ? 'administrator' : membership?.scouting_role;
    const granted = approvedRoles.has(key);
    const active = granted && membership.active === true && expires > Date.now();
    const label = granted ? key.toUpperCase() : text('roleUnverified');
    roleLabel.textContent = granted && !active ? label + ' · ' + text('roleInactive') : label;
    led.hidden = !active;
    led.setAttribute('aria-label', text('roleActive'));
    if (active && Number.isFinite(expires)) {
      expirationTimer = setTimeout(showRole, Math.min(2147483647, expires - Date.now() + 1));
    }
  }

  function showDataStatus() {
    status.textContent = translate(dataStatus.textContent);
    status.classList.toggle('is-verified', dataStatus.textContent === 'Verified live data');
  }

  function localize() {
    for (const element of home.querySelectorAll('[data-v4-text]')) {
      element.textContent = text(element.dataset.v4Text);
    }
    bar.setAttribute('aria-label', text('status'));
    pylon.lang = language.value;
    const pylonClose = pylon.querySelector('#phx-pylon-close');
    pylonClose.setAttribute('aria-label', text('close'));
    pylonClose.title = text('close');
    for (const element of pylon.querySelectorAll('[data-v4-text]')) {
      element.textContent = text(element.dataset.v4Text);
    }
    showRole();
    showDataStatus();
    localizeAccount();
  }

  document.addEventListener('phx:home-membership', event => {
    membership = event.detail;
    showRole();
  });
  document.addEventListener('phx:home-membership-cleared', () => {
    membership = null;
    showRole();
  });
  new MutationObserver(showDataStatus).observe(dataStatus, { childList: true });
  new MutationObserver(localizeAccount).observe(account, { childList: true, subtree: true });
  language.addEventListener('change', localize);
  localize();
})();
