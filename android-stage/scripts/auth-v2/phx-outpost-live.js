(() => {
  'use strict';
  const subscribers = new Set();
  const maxAge = 3 * 60 * 60 * 1000;
  let previous, activeRequest, checked = 0, ended = false;
  let status = 'Loading MightPulse data…';

  function publish() {
    document.getElementById('outpost-live-status').textContent = status;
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
    } catch {
      status = previous ? describe(previous, true) : 'MightPulse data is currently unavailable.';
    }
    checked = Date.now();
    publish();
  }

  function refresh() {
    if (ended || activeRequest || Date.now() - checked < 60_000 || document.documentElement.hasAttribute('data-phx-locked')) return;
    activeRequest = load().catch(() => {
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
    status = '';
    publish();
  });

  function update() {
    if (!document.hidden && ['map', 'report'].includes(document.body.dataset.view)) refresh();
  }
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-phx-locked'] });
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  document.addEventListener('visibilitychange', update);
  setInterval(update, 60_000);
  update();
})();
