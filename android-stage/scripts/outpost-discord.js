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
    field.style.width = '100%';
    field.value = message;
    field.setAttribute('aria-label', 'Message ' + (i+1) + ' of ' + messages.length);
    const copy = doc.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy ' + (i+1) + '/' + messages.length;
    copy.addEventListener('click', async () => {
      try {
        await doc.defaultView.navigator.clipboard.writeText(message);
        copy.textContent = 'Copied ' + (i+1) + '/' + messages.length;
      } catch {
        field.focus(); field.select();
      }
    });
    panel.append(field, copy);
  });
  anchor.after(panel);
  panel.querySelector('button')?.focus();
}

if (typeof module !== 'undefined') module.exports = { splitDiscordReport, splitGameReport };
