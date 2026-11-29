import { boards, publishableKey, scoutV4Boards, supabaseUrl } from "../../../../preview/phx-kvk-operations-v2-config.mjs";

export const response = (data, status = 200) => Response.json(data, {
  status,
  headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" }
});

export async function activeMember(headers) {
  const user = await fetch(supabaseUrl + "/auth/v1/user", { headers, signal: AbortSignal.timeout(8000) });
  if (user.status === 401 || user.status === 403) return 401;
  if (!user.ok) return 503;
  const { id } = await user.json();
  if (!id) return 401;
  const query = new URLSearchParams({ user_id: "eq." + id, select: "active,expires_at,role" });
  const result = await fetch(supabaseUrl + "/rest/v1/nxs_memberships?" + query, {
    headers, signal: AbortSignal.timeout(8000)
  });
  if (!result.ok) return 503;
  const memberships = await result.json();
  return Array.isArray(memberships) && memberships.some(member =>
    member.active === true && ["member", "r4", "r5", "admin"].includes(member.role) &&
    (member.expires_at === null || Date.parse(member.expires_at) > Date.now())
  ) ? 200 : 403;
}

function sourceId(value) {
  if (typeof value !== "string" && !Number.isSafeInteger(value)) return null;
  const id = String(value);
  return /^[1-9][0-9]*$/.test(id) ? id : null;
}

export function validateBoard(board, kingdom, payload) {
  const entry = Array.isArray(payload?.boards) && payload.boards.find(item => item.key === board);
  const rows = entry?.rows;
  const alliance = board.startsWith("alliance_");
  const limit = alliance ? 10 : 100;
  const missing = { board, coverage: 0, entries: [], capturedAt: entry?.captured_at ?? null };
  if (!Array.isArray(rows) || rows.length < limit || rows.length > 100) return missing;
  const ids = new Set();
  const valid = rows.every((row, index) => {
    const id = sourceId(alliance ? row?.aid : row?.uid);
    if (!id || ids.has(id)) return false;
    ids.add(id);
    return row.kid === kingdom && row.rank === index + 1 && Number.isFinite(row.score) &&
      row.score >= 0 && (index === 0 || rows[index - 1].score >= row.score);
  });
  if (!valid) return missing;
  return {
    ...missing, coverage: limit,
    entries: rows.slice(0, limit).map(row => ({
      id: sourceId(alliance ? row.aid : row.uid),
      governorId: alliance ? null : sourceId(row.governor_id),
      rank: row.rank, score: row.score,
      name: (alliance ? row.name ?? row.alliance_name ?? row.nick_name : row.nick_name) ?? null,
      alliance: (alliance ? row.abbr ?? row.alliance_abbr : row.alliance_abbr) ?? null
    }))
  };
}

async function fetchBoard(board, kingdom, headers, mightpulseKey) {
  const query = new URLSearchParams({ board, limit: board.startsWith("alliance_") ? "10" : "100" });
  const signal = AbortSignal.timeout(12000);
  if (mightpulseKey) {
    const result = await fetch(`https://api.mightpulse.com/v1/kingdoms/${kingdom}/ranks?${query}`, {
      headers: { "X-Api-Key": mightpulseKey }, signal
    });
    if (!result.ok) return { coverage: 0, entries: [], capturedAt: null };
    return validateBoard(board, kingdom, await result.json());
  }
  if (!scoutV4Boards.includes(board)) return { coverage: 0, entries: [], capturedAt: null };
  const scoutQuery = new URLSearchParams({ kingdom: String(kingdom), boards: board });
  const result = await fetch(supabaseUrl + "/functions/v1/phalanx-kingdom-scout-report-test?" + scoutQuery,
    { headers, signal });
  const data = result.ok && await result.json();
  const item = data?.kingdom === kingdom && data.results?.find(item => item.board === board);
  const rows = item?.top10;
  if (!item?.quality100 || !Array.isArray(rows) || rows.length !== 10 ||
      !rows.every((row, index) => row?.rank === index + 1 && Number.isFinite(row.score) &&
        row.score >= 0 && (index === 0 || rows[index - 1].score >= row.score))) {
    return { coverage: 0, entries: [], capturedAt: item?.sourceCapturedAt ?? null };
  }
  return {
    coverage: 10, capturedAt: item.sourceCapturedAt ?? null,
    entries: rows.map(row => ({
      id: board.startsWith("alliance_") ? null : sourceId(row.uid),
      governorId: null,
      rank: row.rank, score: row.score, name: row.name, alliance: row.alliance
    }))
  };
}

export async function onRequest({ request, env }) {
  if (request.method !== "GET") return response({ error: "method_not_allowed" }, 405);
  const authorization = request.headers.get("Authorization");
  if (!/^Bearer [^\s]+$/.test(authorization ?? "")) return response({ error: "sign_in_required" }, 401);
  const query = new URL(request.url).searchParams;
  const board = query.get("board");
  const kingdoms = query.getAll("kingdom");
  if (!Object.hasOwn(boards, board) || kingdoms.length < 1 || kingdoms.length > 2 ||
      new Set(kingdoms).size !== kingdoms.length || kingdoms.some(value => !/^[1-9][0-9]{0,4}$/.test(value))) {
    return response({ error: "invalid_selection" }, 400);
  }
  const headers = { Authorization: authorization, apikey: publishableKey };
  try {
    const status = await activeMember(headers);
    if (status !== 200) return response({ error: status === 403 ? "membership_required" : "authorization_unavailable" }, status);
    const source = env.MIGHTPULSE_API_KEY ? "MightPulse" : "MightPulse · Kingdom Scout V4";
    const results = await Promise.all(kingdoms.map(async value => {
      const kingdom = Number(value);
      try {
        return { kingdom, ...await fetchBoard(board, kingdom, headers, env.MIGHTPULSE_API_KEY) };
      } catch {
        return { kingdom, coverage: 0, entries: [], capturedAt: null };
      }
    }));
    return response({ source, board, results });
  } catch {
    return response({ error: "authorization_unavailable" }, 503);
  }
}
