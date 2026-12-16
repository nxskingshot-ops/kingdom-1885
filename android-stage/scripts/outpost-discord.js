'use strict';

const DISCORD_TARGET = 1900;

function splitDiscordReport(report) {
  if (report.length <= DISCORD_TARGET) return [report];

  // Reserve room for both numbers in **Outpost report (part/total)**.
  const digits = String(report.length).length;
  const capacity = DISCORD_TARGET - ('**Outpost report (/)**\n'.length + 2 * digits);
  const chunks = [];
  let start = 0;
  while (start < report.length) {
    let end = Math.min(start + capacity, report.length);
    if (end < report.length) {
      const newline = report.lastIndexOf('\n', end - 1);
      if (newline >= start) {
        end = newline + 1;
      } else {
        const code = report.charCodeAt(end);
        if (code >= 0xDC00 && code <= 0xDFFF) end--;
      }
    }
    chunks.push(report.slice(start, end));
    start = end;
  }
  return chunks.map((chunk, index) => `**Outpost report (${index + 1}/${chunks.length})**\n${chunk}`);
}

async function phxCopyDiscordReport(report, status) {
  const messages = splitDiscordReport(report);
  const existing = document.getElementById('phx-discord-messages');
  existing?.remove();
  if (messages.length === 1) {
    await navigator.clipboard.writeText(messages[0]);
    status.textContent = 'Report copied.';
    return;
  }

  const panel = document.createElement('section');
  panel.className = 'pixel-discord';
  panel.id = 'phx-discord-messages';
  panel.setAttribute('aria-label', 'Discord messages');
  for (const [index, message] of messages.entries()) {
    const title = `Message ${index + 1} of ${messages.length}`;
    const field = document.createElement('textarea');
    field.readOnly = true;
    field.rows = 3;
    field.setAttribute('aria-label', title);
    field.value = message;
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy ' + title.toLowerCase();
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(message);
        status.textContent = title + ' copied.';
      } catch {
        field.focus();
        field.select();
      }
    });
    panel.append(field, copy);
  }
  const button = document.getElementById('report-copy');
  button.after(panel);
  panel.querySelector('button').focus();
  status.textContent = `${messages.length} Discord messages ready to copy individually.`;
}

// Kingshot counts the complete message including its part heading.
function splitGameReport(report) {
  const limit = 520;
  if (report.length <= limit) return [report];
  const digits = String(report.length).length;
  const capacity = limit - ('PHALANX (/ )\n'.length + 2 * digits);
  const chunks = [];
  let chunk = '';
  for (const line of report.match(/[^\n]*\n|[^\n]+$/g) || []) {
    if (line.length > capacity) throw new RangeError('A report line exceeds the in-game message capacity. Use Plain Text or a file export.');
    if (chunk.length + line.length > capacity) {
      chunks.push(chunk);
      chunk = '';
    }
    chunk += line;
  }
  if (chunk) chunks.push(chunk);
  return chunks.map((part, i) => {
    const message = 'PHALANX (' + (i + 1) + '/' + chunks.length + ')\n' + part;
    if (message.length > limit) throw new RangeError('In-game message exceeds 520 characters.');
    return message;
  });
}

function phxExportMessages(doc, anchor, messages, label) {
  doc.getElementById('phx-export-messages')?.remove();
  const panel = doc.createElement('section');
  panel.id = 'phx-export-messages';
  panel.className = 'pixel-discord';
  panel.setAttribute('aria-label', label + ' messages');
  messages.forEach((message, i) => {
    const field = doc.createElement('textarea');
    field.readOnly = true;
    field.rows = 4;
    field.value = message;
    field.setAttribute('aria-label', 'Message ' + (i+1) + ' of ' + messages.length);
    const copy = doc.createElement('button');
    copy.type = 'button';
    const number = `${i + 1}/${messages.length}`;
    const card = doc.createElement('div');
    card.className = 'phx-message-card';
    const heading = doc.createElement('strong');
    heading.textContent = `Message ${i + 1} / ${messages.length}`;
    const feedback = doc.createElement('span');
    feedback.setAttribute('role', 'status');
    copy.textContent = 'Copy ' + number;
    copy.addEventListener('click', async () => {
      feedback.textContent = '';
      copy.textContent = 'Copy ' + number;
      try {
        await doc.defaultView.navigator.clipboard.writeText(message);
        copy.textContent = 'Copied ' + number;
        feedback.textContent = 'Copied to clipboard.';
      } catch {
        field.focus();
        field.select();
        feedback.textContent = 'Clipboard unavailable. Select and copy the message manually.';
      }
    });
    card.append(heading, field, copy, feedback);
    panel.append(card);
  });
  anchor.after(panel);
  panel.querySelector('button')?.focus();
}

function PhxInstallExport(doc, mode, getRows) {
  const ids = mode === 'map' ? ['export-json','export-csv'] : ['report-copy','report-download','matrix-csv'];
  const controls = ids.map(id => doc.getElementById(id));
  if (controls.some(control => !control)) throw new Error('Existing export controls unavailable');
  const menu = doc.createElement('details');
  menu.className = 'phx-export-menu';
  const summary = doc.createElement('summary');
  summary.textContent = 'EXPORT';
  menu.append(summary);
  const text = () => mode === 'map'
    ? ['PHALANX | OUTPOST INTEL', 'Kingdom #1885 · ' + getRows().length + ' selected outposts',
      ...getRows().map(r => [r.observed_owner || r.alliance, r.structure_type || r.name, 'L' + r.level,
        r.coord_x + ',' + r.coord_y, r.bonus].filter(Boolean).join(' · '))].join('\n')
    : doc.getElementById('report-output').textContent;
  const add = (label, icon, action) => {
    const button = doc.createElement('button');
    button.type = 'button';
    const symbol = doc.createElement('span');
    symbol.className = 'phx-export-icon';
    symbol.setAttribute('aria-hidden', 'true');
    symbol.textContent = icon;
    button.append(symbol, label);
    button.addEventListener('click', () => {
      try {
        notice.textContent = '';
        if (!getRows().length) throw new Error('No matching outpost data available for export.');
        doc.getElementById('phx-export-messages')?.remove();
        action();
        menu.open = false;
        if (!doc.getElementById('phx-export-messages')) summary.focus();
      } catch (error) { notice.textContent = error.message; }
    });
    menu.append(button);
  };
  const notice = doc.createElement('p');
  notice.setAttribute('role','status');
  add('Discord', '▤', () => phxExportMessages(doc, menu, splitDiscordReport(text()), 'Discord'));
  add('Kingshot In-Game', '▤', () => phxExportMessages(doc, menu, splitGameReport(text()), 'Kingshot'));
  add('Plain Text', '▤', () => phxExportMessages(doc, menu, [text()], 'Plain Text'));
  add('CSV / Excel', '↓', () => controls[mode === 'map' ? 1 : 2].click());
  if (mode === 'map') add('JSON', '↓', () => controls[0].click());
  else {
    add('Report file', '↓', () => controls[1].click());
    add('JSON', '↓', () => {
      const rows = getRows();
      const url = doc.defaultView.URL.createObjectURL(new Blob([JSON.stringify(rows, null, 2)], {type:'application/json'}));
      const link = doc.createElement('a');
      link.href = url; link.download = 'phalanx-outpost-report.json';
      doc.body.append(link); link.click(); link.remove();
      doc.defaultView.setTimeout(() => doc.defaultView.URL.revokeObjectURL(url), 1000);
    });
  }
  const clear = () => {
    doc.getElementById('phx-export-messages')?.remove();
    doc.getElementById('phx-discord-messages')?.remove();
    notice.textContent = '';
  };
  for (const id of mode === 'map' ? ['a','quad','type','level','q','reset'] :
    ['report-alliance','report-quadrant','report-file']) {
    const control = doc.getElementById(id);
    for (const event of ['change','input']) control?.addEventListener(event, clear);
    if (id === 'reset') control?.addEventListener('click', clear);
  }
  controls[0].before(menu, notice);
  for (const control of controls) control.hidden = true;
  doc.addEventListener('phx:export-data-changed', clear);
}

if (typeof window !== 'undefined') window.PhxInstallExport = PhxInstallExport;

if (typeof module !== 'undefined') module.exports = { splitDiscordReport, splitGameReport };
