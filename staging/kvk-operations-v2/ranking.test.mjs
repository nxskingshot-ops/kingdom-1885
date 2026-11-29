import assert from "node:assert/strict";
import { test } from "node:test";
import { onRequest, validateBoard } from "./functions/api/ranking.js";

function rows(size, kingdom, idKey = "uid") {
  return Array.from({ length: size }, (_, index) => ({
    [idKey]: index + 100, rank: index + 1, score: 100000 - index, kid: kingdom
  }));
}

test("validates player top 100 and alliance top 10 without mixing kingdom or IDs", () => {
  const personal = { key: "personal_power", rows: rows(100, 1885), captured_at: 1795900000 };
  personal.rows[0].governor_id = "123456789";
  const playerData = validateBoard(personal.key, 1885, { boards: [personal] });
  assert.equal(playerData.coverage, 100);
  assert.equal(playerData.entries[0].id, "100");
  assert.equal(playerData.entries[0].governorId, "123456789");
  assert.equal(validateBoard(personal.key, 1924, { boards: [personal] }).coverage, 0);
  personal.rows[99].uid = personal.rows[0].uid;
  assert.equal(validateBoard(personal.key, 1885, { boards: [personal] }).coverage, 0);
  const alliance = { key: "alliance_power", rows: rows(10, 1924, "aid") };
  Object.assign(alliance.rows[0], { name: "Testallianz", abbr: "TST" });
  const data = validateBoard(alliance.key, 1924, { boards: [alliance] });
  assert.equal(data.coverage, 10);
  assert.equal(data.entries[0].id, "100");
  assert.equal(data.entries[0].name, "Testallianz");
  assert.equal(data.entries[0].alliance, "TST");
  assert.equal(data.entries[0].governorId, null);
});

test("blocks missing, inactive and expired membership before fetching rankings", async context => {
  const request = new Request("https://stage.example/api/ranking?kingdom=1885&board=personal_power",
    { headers: { Authorization: "Bearer fixture" } });
  const anonymous = await onRequest({ request: new Request(request.url), env: {} });
  assert.equal(anonymous.status, 401);
  for (const member of [
    { active: false, role: "r5", expires_at: null },
    { active: true, role: "kingdom", expires_at: null },
    { active: true, role: "member", expires_at: "2000-01-01T00:00:00Z" }
  ]) {
    const fetchMock = context.mock.method(globalThis, "fetch", async url => Response.json(
      url.endsWith("/auth/v1/user") ? { id: "fixture" } : [member]
    ));
    const result = await onRequest({ request, env: {} });
    assert.equal(result.status, 403);
    assert.equal(fetchMock.mock.callCount(), 2);
    fetchMock.mock.restore();
  }
});

test("V4 fallback returns real coverage and suppresses upstream failures", async context => {
  context.mock.method(globalThis, "fetch", async input => {
    const url = new URL(input);
    if (url.pathname === "/auth/v1/user") return Response.json({ id: "fixture" });
    if (url.pathname === "/rest/v1/nxs_memberships") return Response.json([{ active: true, role: "member", expires_at: null }]);
    const kingdom = Number(url.searchParams.get("kingdom"));
    if (kingdom === 1924) return new Response(null, { status: 503 });
    return Response.json({ kingdom, results: [{ board: "personal_power", quality100: true,
      sourceCapturedAt: 1795900000, top10: rows(10, kingdom) }] });
  });
  const request = new Request("https://stage.example/api/ranking?kingdom=1885&kingdom=1924&board=personal_power",
    { headers: { Authorization: "Bearer fixture" } });
  const result = await onRequest({ request, env: {} });
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("Cache-Control"), "private, no-store");
  const data = await result.json();
  assert.deepEqual(data.results.map(row => [row.kingdom, row.coverage]), [[1885, 10], [1924, 0]]);
  assert.equal(data.results[0].entries[0].id, "100");
  assert.equal(data.results[0].entries[0].governorId, null);
});

test("archive retains the session and requests plans for the selected opponent only", async context => {
  const { onRequest: records } = await import("./functions/api/records.js");
  const mock = context.mock.method(globalThis, "fetch", async (input, options) => {
    const url = new URL(input);
    assert.equal(options.headers.Authorization, "Bearer fixture");
    if (url.pathname === "/auth/v1/user") return Response.json({ id: "fixture" });
    if (url.pathname === "/rest/v1/nxs_memberships") return Response.json([{ active: true, role: "member", expires_at: null }]);
    if (url.pathname === "/rest/v1/nxs_battle_readiness_plans") {
      assert.equal(url.searchParams.get("opponent_kingdom"), "eq.1924");
      return Response.json([]);
    }
    if (url.pathname === "/rest/v1/kvk_snapshots") {
      return Response.json([{ snapshot_date: "2026-10-02", tracked_players: 50 }]);
    }
    throw Error("Unexpected URL");
  });
  const request = new Request("https://stage.example/api/records?opponent=1924",
    { headers: { Authorization: "Bearer fixture" } });
  const result = await records({ request });
  assert.equal(mock.mock.callCount(), 4);
  assert.deepEqual(await result.json(), { plan: null, archive: [{ snapshot_date: "2026-10-02", tracked_players: 50 }] });
});
