import { publishableKey, supabaseUrl } from "../../../../preview/phx-kvk-operations-v2-config.mjs";
import { activeMember, response } from "./ranking.js";

async function readTable(table, options, headers) {
  const query = new URLSearchParams(options);
  const result = await fetch(supabaseUrl + "/rest/v1/" + table + "?" + query,
    { headers, signal: AbortSignal.timeout(8000) });
  if (!result.ok) return null;
  const rows = await result.json();
  return Array.isArray(rows) ? rows : null;
}

export async function onRequest({ request }) {
  if (request.method !== "GET") return response({ error: "method_not_allowed" }, 405);
  const authorization = request.headers.get("Authorization");
  if (!/^Bearer [^\s]+$/.test(authorization ?? "")) return response({ error: "sign_in_required" }, 401);
  const opponent = new URL(request.url).searchParams.get("opponent");
  if (!/^[1-9][0-9]{0,4}$/.test(opponent ?? "")) return response({ error: "invalid_selection" }, 400);
  const headers = { Authorization: authorization, apikey: publishableKey };
  try {
    const status = await activeMember(headers);
    if (status !== 200) return response({ error: status === 403 ? "membership_required" : "authorization_unavailable" }, status);
    const [plans, archive] = await Promise.allSettled([
      readTable("nxs_battle_readiness_plans", {
        opponent_kingdom: "eq." + opponent, select: "opponent_kingdom,updated_at,revision",
        order: "updated_at.desc", limit: "1"
      }, headers),
      readTable("kvk_snapshots", {
        select: "snapshot_date,tracked_players", order: "snapshot_date.desc", limit: "10"
      }, headers)
    ]);
    return response({
      plan: plans.status === "fulfilled" ? plans.value?.[0] ?? null : null,
      archive: archive.status === "fulfilled" ? archive.value : null
    });
  } catch {
    return response({ error: "authorization_unavailable" }, 503);
  }
}
