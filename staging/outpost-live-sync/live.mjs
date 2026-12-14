import { validate } from './validate.mjs';
import { appendSnapshot } from './history.mjs';

export const kingdom = 1885;
export const maxAge = 3 * 60 * 60 * 1000;
const typeName = row => row.name?.replace(/^Lv\. [1-4] /, '');

export function createModel(freeze, overlay, seed) {
  const baseline = new Map(overlay.rows.map(row => [row.mightpulse_id, row]));
  const expected = new Map(seed.rows.map(row => [row.id, row.buff]));
  if (baseline.size !== 74 || expected.size !== 74 || freeze.rows.some(row => {
    const local = baseline.get(Number(row.source_id));
    return !local || local.coord_x !== row.x || local.coord_y !== row.y || local.level !== row.level;
  })) throw new Error('invalid_baseline');

  function check(payload, now) {
    if (!Array.isArray(payload?.rows) || !payload.rows.every(row => {
      const local = baseline.get(row?.id);
      const bonus = expected.get(row?.id);
      return local && bonus && row.name === 'Lv. ' + local.level + ' ' + typeName(row)
        && typeName(row) === local.structure_type
        && row.buff?.type === bonus.type && row.buff.name === bonus.name
        && Number.isFinite(row.buff.pct) && row.buff.pct > 0 && row.buff.pct <= 100
        && Number.isInteger(row.buff.value) && row.buff.value === row.buff.pct * 100
        && (local.structure_type !== 'Armory' || row.buff.pct === bonus.pct)
        && (row.owner === null || (typeof row.owner === 'string' && /^[^\s\p{Cc}]{1,16}$/u.test(row.owner)))
        && Number.isFinite(row.updated_at) && row.updated_at > 0 && row.updated_at * 1000 <= now;
    })) return { ok: false, reason: 'invalid_fields' };

    return validate(freeze, { ...payload, source_rows: payload.rows }, now);
  }

  function accept(raw, previous, now) {
    if (raw?.ok !== true || raw.kid !== kingdom || !Array.isArray(raw.outposts)) {
      return { ok: false, reason: 'invalid_source' };
    }
    const rows = raw.outposts.map(row => ({
      id: row?.outpost_id, x: row?.x, y: row?.y, name: row?.name, level: row?.level,
      buff: row?.buff && { name: row.buff.name, pct: row.buff.pct, type: row.buff.type, value: row.buff.value },
      owner: row?.owner?.abbr ?? null, verified: row?.verified, updated_at: row?.updated_at
    }));
    const checkedAt = new Date(now).toISOString();
    const previousCheck = check(previous, Date.parse(previous?.checked_at));
    if (!previousCheck.ok) return { ok: false, reason: 'invalid_previous' };
    const checked = check({ kingdom, rows, cached_at: raw.cached_at, fresh: raw.fresh }, now);
    if (!checked.ok) return checked;
    const priorTimes = new Map(previous.rows.map(row => [row.id, row.updated_at]));
    if (rows.some(row => row.updated_at < priorTimes.get(row.id))) {
      return { ok: false, reason: 'older_observation' };
    }
    const captured = Date.parse(checked.snapshot.captured_at);
    const priorCapture = Date.parse(previousCheck.snapshot.captured_at);
    if (captured < priorCapture) return { ok: false, reason: 'older_snapshot' };
    if (captured === priorCapture) {
      const priorRows = new Map(previous.rows.map(row => [row.id, row]));
      const identical = rows.every(row => {
        const prior = priorRows.get(row.id);
        return row.owner === prior.owner && row.updated_at === prior.updated_at
          && row.buff.pct === prior.buff.pct;
      });
      return { ok: false, reason: identical ? 'validated_unchanged' : 'same_timestamp_changed' };
    }
    const history = appendSnapshot({ snapshots: [previousCheck.snapshot], events: [] }, checked, checkedAt);
    if (!history.ok) return history;
    const version = 'PHX-OUTPOST-LIVE-SNAPSHOT-' + checked.snapshot.captured_at.replace(/[-:]/g, '');
    return {
      ok: true, events: history.state.events,
      payload: { version, kingdom, checked_at: checkedAt, cached_at: raw.cached_at, fresh: true, rows }
    };
  }

  function read(payload, now, attempt) {
    const checked = check(payload, Date.parse(payload?.checked_at));
    if (!checked.ok) throw new Error('invalid_stored_snapshot');
    const syncFailed = Boolean(attempt && !['ok', 'not_newer', 'validated_unchanged'].includes(attempt.result)
      && Date.parse(attempt.attempted_at) >= Date.parse(payload.checked_at));
    const dataTime = checked.snapshot.captured_at;
    return {
      kingdom, snapshot_id: payload.version, checked_at: payload.checked_at, captured_at: dataTime,
      stale: syncFailed || now - Date.parse(dataTime) > maxAge, sync_failed: syncFailed,
      rows: payload.rows.map(row => {
        const local = baseline.get(row.id);
        return {
          id: local.id, source_key: local.source_key, coord_x: local.coord_x, coord_y: local.coord_y,
          structure_type: local.structure_type, level: local.level, mightpulse_id: row.id,
          observed_owner: row.owner, owner_status: row.owner === null ? 'unknown' : 'observed',
          observed_bonus: '+' + row.buff.pct + '% ' + row.buff.name, verified: row.verified,
          observed_at: new Date(row.updated_at * 1000).toISOString(),
          historical_alliance: local.alliance, historical_bonus: local.bonus, official_assignment: null
        };
      }).sort((a, b) => a.id - b.id)
    };
  }

  return { accept, read };
}
