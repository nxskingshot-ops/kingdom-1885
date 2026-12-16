const assert = require('node:assert/strict');
const { test } = require('node:test');
const { splitDiscordReport, splitGameReport } = require('./outpost-discord.js');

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

test('Kingshot preserves short and exactly 520-character messages', () => {
  for (const report of ['NXS ⚔️', 'x'.repeat(520)]) assert.deepEqual(splitGameReport(report), [report]);
});
test('Kingshot numbered messages preserve every complete row within 520 UTF-16 units', () => {
  const report = 'PHALANX | NXS\n' + Array.from({length:74}, (_,i) => 'NXS · Arsenal L2 · '+i+',138 · +10% 🎯\n').join('');
  const messages = splitGameReport(report);
  assert.ok(messages.length > 1);
  let joined = '';
  for (const [i,message] of messages.entries()) {
    const prefix = 'PHALANX ('+(i+1)+'/'+messages.length+')\n';
    assert.ok(message.startsWith(prefix));
    assert.ok(message.length <= 520);
    assert.ok(message.isWellFormed());
    joined += message.slice(prefix.length);
  }
  assert.equal(joined, report);
});
test('Kingshot fails explicitly rather than truncating an overlong record', () => {
  assert.throws(() => splitGameReport('x'.repeat(521)), RangeError);
});
