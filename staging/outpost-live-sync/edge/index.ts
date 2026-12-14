import { createModel } from './live.mjs';
import freeze from './freeze.json' with { type: 'json' };
import overlay from './overlay.json' with { type: 'json' };
import seed from './seed.json' with { type: 'json' };

const model = createModel(freeze, overlay, seed);
const preview = 'https://phx-home-v4-english-final-20.nexus-phalanx-kvk-test.pages.dev';
const source = 'https://api.mightpulse.com/v1';
const project = Deno.env.get('SUPABASE_URL');
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

async function rpc(name: string, args: object) {
  const res = await fetch(project + '/rest/v1/rpc/' + name, {
    method: 'POST', headers: { apikey: key!, authorization: 'Bearer ' + key, 'content-type': 'application/json' },
    body: JSON.stringify(args), redirect: 'error', signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error('storage_unavailable');
  return res.json();
}

async function sourceRequest(path: string) {
  const apiKey = Deno.env.get('MIGHTPULSE_API_KEY');
  if (!apiKey) throw new Error('source_unconfigured');
  return fetch(source + path, { headers: { 'X-Api-Key': apiKey }, redirect: 'error', signal: AbortSignal.timeout(20000) });
}

async function quota() {
  const res = await sourceRequest('/usage');
  if (!res.ok) throw new Error('quota_unavailable');
  const data = await res.json();
  if (data?.ok !== true || ![data.daily?.limit, data.daily?.remaining, data.minute?.remaining]
    .every(value => Number.isInteger(value) && value >= 0)) throw new Error('quota_unavailable');
  return { limit: data.daily.limit, daily_remaining: data.daily.remaining, minute_remaining: data.minute.remaining };
}

async function sync() {
  const { snapshot } = await rpc('phx_outpost_stage_read', {});
  let result = { ok: false, reason: 'source_unavailable' } as ReturnType<typeof model.accept>;
  try {
    const usage = await quota();
    if (usage.limit < 12 || usage.daily_remaining < 1 || usage.minute_remaining < 1) {
      result = { ok: false, reason: 'quota_exhausted' };
    } else {
      const upstream = await sourceRequest('/kingdoms/1885/outposts?wait=5');
      if (upstream.ok) {
        const payload = await upstream.json().catch(() => null);
        result = model.accept(payload, snapshot, Date.now());
      } else {
        result = { ok: false, reason: 'upstream_http_' + upstream.status };
      }
    }
  } catch {
    // Network and quota errors preserve the last accepted snapshot.
  }
  const outcome = await rpc('phx_outpost_stage_record', {
    expected_id: snapshot?.version ?? null, result_code: result.ok ? 'ok' : result.reason,
    next_snapshot: result.ok ? result.payload : null, next_changes: result.ok ? result.events : []
  });
  return { outcome, changes: outcome === 'ok' && result.ok ? result.events.length : 0 };
}

Deno.serve(async req => {
  const origin = req.headers.get('origin');
  const headers = new Headers({ 'cache-control': 'no-store', 'vary': 'Origin' });
  if (origin === preview) headers.set('access-control-allow-origin', origin);
  const reply = (body: object, status = 200) => Response.json(body, { status, headers });

  if (origin && origin !== preview) return reply({ error: 'origin_not_allowed' }, 403);
  if (new URL(req.url).search) return reply({ error: 'unexpected_query' }, 400);
  if (req.method === 'OPTIONS' && origin === preview) {
    headers.set('access-control-allow-headers', 'apikey, authorization');
    headers.set('access-control-allow-methods', 'GET');
    return new Response(null, { status: 204, headers });
  }
  if (!project || !key) return reply({ error: 'unavailable' }, 503);

  try {
    if (req.method === 'GET') {
      const bearer = req.headers.get('authorization');
      if (!bearer?.startsWith('Bearer ')) return reply({ error: 'unauthorized' }, 401);
      const identity = await fetch(project + '/auth/v1/user', {
        headers: { apikey: key, authorization: bearer }, redirect: 'error', signal: AbortSignal.timeout(8000)
      });
      if ([401, 403].includes(identity.status)) return reply({ error: 'unauthorized' }, 401);
      if (!identity.ok) return reply({ error: 'unavailable' }, 503);
      const user = await identity.json();
      if (!user?.id || user.role !== 'authenticated' || user.is_anonymous === true) {
        return reply({ error: 'unauthorized' }, 401);
      }
      const state = await rpc('phx_outpost_stage_read', {});
      const now = Date.now();
      const modelState = model.read(state.snapshot, now, state.attempt);
      // UTC cron: minute 05 of each even hour. Do not infer success from a GET.
      const period = 2 * 60 * 60 * 1000;
      const offset = 5 * 60 * 1000;
      const next = (Math.floor((now - offset) / period) + 1) * period + offset;
      const successAt = state.last_success_at ?? null;
      const result = state.attempt?.result ?? null;
      return reply({
        ...modelState,
        sync_status: result === null || result === 'not_newer' ? 'unknown' :
          ['ok', 'validated_unchanged'].includes(result) ? 'success' : 'failed',
        last_success_at: successAt,
        next_sync_at: new Date(next).toISOString(),
        server_now: new Date(now).toISOString()
      });
    }

    if (req.method === 'POST' && !origin) {
      const token = req.headers.get('x-phalanx-cron-auth');
      if (!token || token.length > 256 || !await rpc('phalanx_verify_cron_secret', { provided: token })) {
        return reply({ error: 'unauthorized' }, 401);
      }
      const purpose = req.headers.get('x-phalanx-outpost-action');
      if (purpose === 'quota') return reply(await quota());
      if (purpose !== 'sync') return reply({ error: 'unknown_action' }, 400);
      const result = await sync();
      return reply(result, ['ok', 'validated_unchanged', 'superseded'].includes(result.outcome) ? 200 : 502);
    }
    return reply({ error: 'method_not_allowed' }, 405);
  } catch {
    return reply({ error: 'unavailable' }, 503);
  }
});
