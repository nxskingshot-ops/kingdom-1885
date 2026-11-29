import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.89.0/+esm";
import { boards, publishableKey, supabaseUrl } from "./phx-kvk-operations-v2-config.mjs";

const sb = createClient(supabaseUrl, publishableKey, {
  auth: { storageKey: "phx-kvk-operations-v2-auth" }
});
const $ = id => document.getElementById(id);
const format = new Intl.NumberFormat("de-DE");
const known = value => value === null || value === undefined || value === "" ? "UNKNOWN" : String(value);
const node = (tag, value, cls) => {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  if (cls) element.className = cls;
  return element;
};

let board = "personal_power";
let session;
let pending;
let report;

function clearReport() {
  report = undefined;
  $("report").hidden = true;
  $("export").hidden = true;
  $("ranking").replaceChildren();
  $("summary").replaceChildren();
  $("details").replaceChildren();
  $("dossier").close();
}

function renderSession(nextSession) {
  if (session?.user?.id !== nextSession?.user?.id) {
    pending?.abort();
    pending = undefined;
    clearReport();
    $("message").textContent = "Noch kein Bericht angefordert.";
  }
  session = nextSession;
  $("auth").hidden = !!session;
  $("app").hidden = !session;
  $("logout").hidden = !session;
  $("authstatus").textContent = session ? "Angemeldet" : "Bitte mit dem PHALANX-Testkonto anmelden.";
}

function captureTime(value) {
  if (!value) return "UNKNOWN";
  const instant = new Date(typeof value === "number" && value < 1e12 ? value * 1000 : value);
  return Number.isNaN(instant.getTime()) ? "UNKNOWN" : instant.toISOString();
}

function showDossier(player, result) {
  $("details").replaceChildren(
    node("p", player.name ? player.name : "UNKNOWN", "name"),
    node("p", `Kingshot-Spieler-ID ${known(player.governorId)} · MightPulse-UID ${known(player.id)}`),
    node("p", `Königreich #${result.kingdom} · Allianz ${known(player.alliance)}`),
    node("p", `${boards[board]} · Rang ${player.rank} · ${format.format(player.score)}`),
    node("p", "TG, Rally- und Garrison-Rolle · UNKNOWN")
  );
  $("dossier").showModal();
}

function renderReport(data) {
  $("summary").textContent = boards[data.board];
  for (const result of data.results) {
    const panel = node("section", undefined, "panel");
    panel.append(node("h2", "Königreich #" + result.kingdom));
    const target = board.startsWith("alliance_") ? 10 : 100;
    panel.append(node("p", `${data.source} · ${result.coverage}/${target} · Datenstand ${captureTime(result.capturedAt)}`, "tiny"));
    if (!result.coverage) panel.append(node("p", "Ranking · UNKNOWN"));
    for (const entry of result.entries) {
      const row = node("div", undefined, "row");
      const left = node("div");
      const label = `#${entry.rank} · ${known(entry.name ?? entry.alliance)}`;
      if (!board.startsWith("alliance_") && entry.id) {
        const button = node("button", label, "name-button");
        button.onclick = () => showDossier(entry, result);
        left.append(button);
      } else {
        left.append(node("div", label, "name"));
      }
      left.append(node("div", known(entry.alliance), "tiny muted"));
      row.append(left, node("div", format.format(entry.score), "score"));
      panel.append(row);
    }
    $("ranking").append(panel);
  }
  report = data;
  $("report").hidden = false;
  $("export").hidden = !data.results.some(result => result.coverage);
}

async function loadBoard() {
  if (!session || !$("compare").reportValidity()) return;
  const kingdoms = [$("kingdom").value, $("opponent").value];
  pending?.abort();
  pending = undefined;
  clearReport();
  if (Number(kingdoms[0]) === Number(kingdoms[1])) {
    $("message").textContent = "Bitte zwei unterschiedliche Königreiche eingeben.";
    return;
  }
  const controller = new AbortController();
  pending = controller;
  const query = new URLSearchParams({ board });
  for (const kingdom of kingdoms) query.append("kingdom", kingdom);
  $("message").textContent = "MightPulse-Daten werden geladen …";
  try {
    const result = await fetch("/api/ranking?" + query, {
      headers: { Authorization: "Bearer " + session.access_token }, signal: controller.signal
    });
    if (!result.ok) {
      if (result.status === 401) throw Error("Sitzung abgelaufen. Bitte erneut anmelden.");
      if (result.status === 403) throw Error("Aktive NEXUS-Mitgliedschaft erforderlich.");
      throw Error("Datenabruf vorübergehend nicht verfügbar.");
    }
    const data = await result.json();
    if (pending !== controller) return;
    renderReport(data);
    $("message").textContent = data.results.every(result => result.coverage === (data.board.startsWith("alliance_") ? 10 : 100))
      ? "Ranking geladen."
      : "Die Quelle liefert für diese Auswahl unvollständige Rankingdaten.";
  } catch (error) {
    if (pending === controller) $("message").textContent = error.message;
  } finally {
    if (pending === controller) pending = undefined;
  }
}

for (const [key, label] of Object.entries(boards)) {
  const button = node("button", label);
  button.type = "button";
  button.setAttribute("aria-pressed", String(key === board));
  button.onclick = () => {
    board = key;
    for (const tab of $("tabs").children) tab.setAttribute("aria-pressed", String(tab === button));
    loadBoard();
  };
  $("tabs").append(button);
}

function invalidateSelection() {
  pending?.abort();
  pending = undefined;
  clearReport();
  $("message").textContent = "Vergleich neu laden.";
}
$("kingdom").oninput = invalidateSelection;
$("opponent").oninput = invalidateSelection;
$("compare").onsubmit = event => { event.preventDefault(); loadBoard(); };
$("login").onsubmit = async event => {
  event.preventDefault();
  $("authstatus").textContent = "Anmeldung läuft …";
  try {
    const { error } = await sb.auth.signInWithPassword({
      email: $("email").value, password: $("password").value
    });
    if (error) throw error;
    $("password").value = "";
  } catch {
    $("authstatus").textContent = "Anmeldung fehlgeschlagen.";
  }
};
$("logout").onclick = async () => {
  const { error } = await sb.auth.signOut({ scope: "local" });
  if (error) $("authstatus").textContent = "Abmeldung fehlgeschlagen.";
};
$("export").onclick = () => {
  if (!report || !session) return;
  const csvCell = value => {
    const text = known(value);
    const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const rows = [["Kingdom", "Board", "Source", "Captured UTC", "Rank", "MightPulse ID", "Kingshot Player ID", "Name", "Alliance", "Score"]];
  for (const result of report.results) for (const row of result.entries) {
    rows.push([result.kingdom, report.board, report.source, captureTime(result.capturedAt),
      row.rank, row.id, row.governorId, row.name, row.alliance, row.score]);
  }
  const file = new Blob(["\ufeff", rows.map(row => row.map(csvCell).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const href = URL.createObjectURL(file);
  const link = node("a");
  link.href = href;
  link.download = "phalanx-ranking-" + report.board + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
};

sb.auth.onAuthStateChange((_event, nextSession) => renderSession(nextSession));

let recordsRequest;
$("operations").ontoggle = async () => {
  recordsRequest?.abort();
  $("records").replaceChildren();
  if (!$("operations").open || !session) return;
  if (!$("opponent").reportValidity()) {
    $("records-status").textContent = "Bitte zuerst den Gegner eingeben.";
    return;
  }
  const controller = new AbortController();
  recordsRequest = controller;
  $("records-status").textContent = "Projektquellen werden geladen …";
  try {
    const query = new URLSearchParams({ opponent: $("opponent").value });
    const result = await fetch("/api/records?" + query, {
      headers: { Authorization: "Bearer " + session.access_token }, signal: controller.signal
    });
    if (!result.ok) {
      throw Error(result.status === 403 ? "Aktive NEXUS-Mitgliedschaft erforderlich." : "Projektquellen vorübergehend nicht verfügbar.");
    }
    const data = await result.json();
    if (controller.signal.aborted) return;
    $("records").append(
      node("h2", "Battle Readiness"),
      node("p", data.plan
        ? `Plan für #${data.plan.opponent_kingdom} · Version ${known(data.plan.revision)} · ${captureTime(data.plan.updated_at)}`
        : "Einsatzplan für diesen Gegner · UNKNOWN"),
      node("h2", "Combat Intelligence"),
      node("p", "Vorhandene Roster-Snapshots · Quelle PHALANX KvK-Archiv"),
      node("p", data.archive?.length ? data.archive.map(snapshot =>
        `${known(snapshot.snapshot_date)} · ${known(snapshot.tracked_players)} erfasste Spieler`).join(" | ") : "UNKNOWN"),
      node("p", "Bestätigte Schlachtergebnisse und Teilnahme für diese Paarung · UNKNOWN")
    );
    $("records-status").textContent = "";
  } catch (error) {
    if (!controller.signal.aborted) $("records-status").textContent = error.message;
  }
};
function closeRecords() {
  recordsRequest?.abort();
  $("operations").open = false;
  $("records").replaceChildren();
  $("records-status").textContent = "";
}
$("opponent").addEventListener("input", closeRecords);
sb.auth.onAuthStateChange((_event, nextSession) => { if (!nextSession) closeRecords(); });
