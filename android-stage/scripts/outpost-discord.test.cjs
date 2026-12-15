const assert = require('node:assert/strict');
const { test } = require('node:test');
const { splitDiscordReport } = require('./outpost-discord.js');

test('short and exactly 1900-character reports are unchanged', () => {
  for (const report of ['**NXS** ⚔️\nReport', '⚔️'.repeat(950)]) {
    assert.deepEqual(splitDiscordReport(report), [report]);
  }
});

test('each numbered Discord message includes formatting and emoji within budget', () => {
  const fixtures = [
    ('**NXS** · 74 outposts ⚔️\n' + 'Coordinates 🎯 · +10%\n'.repeat(650)),
    'x' + '🎯'.repeat(18_000) + '\n' + 'y'.repeat(2001),
    'Short first line\n' + '🥇'.repeat(1300) + '\nLast line.',
  ];
  for (const report of fixtures) {
    const messages = splitDiscordReport(report);
    assert.ok(messages.length > 1);
    let joined = '';
    for (const [index, message] of messages.entries()) {
      const prefix = `**Outpost report (${index + 1}/${messages.length})**\n`;
      assert.ok(message.startsWith(prefix));
      assert.ok(message.length <= 1900);
      assert.ok(message.isWellFormed());
      joined += message.slice(prefix.length);
    }
    assert.equal(joined, report);
  }
});
