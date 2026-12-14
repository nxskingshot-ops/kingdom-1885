(() => {
  'use strict';
  const subscribers = new Set();
  const maxAge = 3 * 60 * 60 * 1000;
  let previous, activeRequest, checked = 0, ended = false;
  let status = 'Loading MightPulse data…';
  let syncClock = null;
  let syncUnavailable = false;
  const menu = document.getElementById('territory-function-menu');
  menu?.addEventListener('click', event => {
    const target = event.target.closest('[data-phx-report-menu]');
    if (!target) return;
    menu.hidePopover();
    document.getElementById('b-' + target.dataset.phxReportMenu).click();
  });
  const originalPylon = document.createElement('img');
  originalPylon.src = './home-v41/pylon-original.webp';
  originalPylon.alt = '';
  function updateReportNavigation() {
    const pylon = document.querySelector('#phx-r3-nav button:last-child');
    if (document.body.dataset.view === 'report' && menu) pylon?.prepend(originalPylon);
    else {
      originalPylon.remove();
      if (menu?.matches(':popover-open')) menu.hidePopover();
    }
  }
  function renderSyncClock() {
    const panel = document.getElementById('phx-report-sync');
    if (!panel) return;
    const now = syncClock ? syncClock.server + (performance.now() - syncClock.received) : NaN;
    const format = (ms) => {
      if (!Number.isFinite(ms)) return '--:--:--';
      const n = Math.max(0, Math.floor(ms / 1000));
      return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60].map(v => String(v).padStart(2, '0')).join(':');
    };
    panel.querySelector('[data-since]').textContent = format(now - (syncClock?.last ?? NaN));
    panel.querySelector('[data-until]').textContent = format((syncClock?.next ?? NaN) - now);
    const outcome = syncUnavailable ? 'unknown' : syncClock?.outcome ?? 'unknown';
    const led = panel.querySelector('[data-led]');
    led.dataset.state = outcome;
    led.setAttribute('aria-label', outcome === 'success' ? 'Last sync successful' : outcome === 'failed' ? 'Last sync failed' : 'Sync status unknown');
    led.title = led.getAttribute('aria-label');
  }
  setInterval(renderSyncClock, 1000);

  function publish() {
    const warning = syncUnavailable || Boolean(previous?.stale || previous?.sync_failed);
    const primary = document.getElementById('outpost-live-status');
    primary.textContent = status.replaceAll('MightPulse · ', '').replaceAll('MightPulse data', 'Outpost data');
    primary.toggleAttribute('data-warning', warning);
    document.getElementById('map-bridge-status')?.toggleAttribute('data-warning', warning);
    for (const render of subscribers) render(previous, status);
  }

  function describe(state, unreachable = false) {
    const format = new Intl.DateTimeFormat('en-GB', {
      dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Berlin'
    });
    const outdated = unreachable || state.stale || Date.now() - Date.parse(state.captured_at) > maxAge;
    return 'MightPulse · Last successful sync: ' + format.format(new Date(state.checked_at))
      + ' (Berlin) · Data as of: ' + format.format(new Date(state.captured_at)) + ' (Berlin)'
      + (outdated ? ' · Stale data' : ' · Up to date')
      + (unreachable || state.sync_failed ? ' · Sync failed' : '');
  }

  async function load() {
    const auth = window.PhxAuthV2;
    const token = await auth.token();
    if (!token) return;
    try {
      const { status: response, data } = await auth.request('/functions/v1/phx-outpost-live-stage-v1', { token });
      if (ended) return;
      if (response === 401 || response === 403) {
        previous = null;
        syncClock = null;
        throw new Error('unauthorized');
      }
      if (response !== 200 || data?.kingdom !== 1885 || !Array.isArray(data.rows) || data.rows.length !== 74
          || new Set(data.rows.map(row => row.id)).size !== 74 || typeof data.snapshot_id !== 'string'
          || !Number.isFinite(Date.parse(data.captured_at)) || !Number.isFinite(Date.parse(data.checked_at))) {
        throw new Error('invalid_snapshot');
      }
      previous = {
        ...data,
        rows: data.rows.map(row => ({ ...row, alliance: row.observed_owner ?? 'Unknown', bonus: row.observed_bonus }))
      };
      status = describe(previous);
      syncUnavailable = false;
      const server = Date.parse(data.server_now), next = Date.parse(data.next_sync_at);
      syncClock = Number.isFinite(server) && Number.isFinite(next) && ['success','failed','unknown'].includes(data.sync_status)
        ? { server, next, last: Date.parse(data.last_success_at), received: performance.now(), outcome: data.sync_status }
        : null;
      renderSyncClock();
    } catch {
      syncUnavailable = true;
      renderSyncClock();
      status = previous ? describe(previous, true) : 'MightPulse data is currently unavailable.';
    }
    checked = Date.now();
    publish();
  }

  function refresh() {
    if (ended || activeRequest || Date.now() - checked < 60_000 || document.documentElement.hasAttribute('data-phx-locked')) return;
    activeRequest = load().catch(() => {
      syncUnavailable = true;
      renderSyncClock();
      status = previous ? describe(previous, true) : 'MightPulse data is currently unavailable.';
      publish();
    }).finally(() => { activeRequest = undefined; });
  }

  window.PhxOutpostLive = {
    subscribe(render) {
      subscribers.add(render);
      render(previous, status);
      return () => subscribers.delete(render);
    }
  };

  publish();
  dispatchEvent(new Event('phx:outpost-ready'));

  document.addEventListener('phx:auth-ended', () => {
    ended = true;
    previous = null;
    syncClock = null;
    syncUnavailable = false;
    renderSyncClock();
    status = '';
    publish();
  });

  function update() {
    updateReportNavigation();
    if (!document.hidden && ['map', 'report'].includes(document.body.dataset.view)) refresh();
  }
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-phx-locked'] });
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  document.addEventListener('visibilitychange', update);
  setInterval(update, 60_000);
  update();
})();
