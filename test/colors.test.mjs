// Group color picker. Run: npm test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pickGroupColor, GROUP_COLORS, ALL_GROUP_COLORS} from '../extension/share/ng/avatar.js';

test('picks a color no group uses yet', () => {
  const used = GROUP_COLORS.slice(0, -1);
  for (let i = 0; i < 20; i++) assert.equal(pickGroupColor(used), GROUP_COLORS.at(-1));
  assert.ok(GROUP_COLORS.includes(pickGroupColor([])));
});

test('grey only when every other color is taken', () => {
  assert.notEqual(pickGroupColor(['red']), 'grey');
  assert.equal(pickGroupColor([...GROUP_COLORS]), 'grey');
});

test('then the least used colors', () => {
  const used = [...ALL_GROUP_COLORS, ...ALL_GROUP_COLORS.filter(c => c !== 'teal')];
  assert.equal(pickGroupColor(used), 'teal');
});

test('the 9 browser tab group colors are valid group colors', () => {
  for (const c of ['grey', 'blue', 'red', 'yellow', 'green', 'pink', 'purple', 'cyan', 'orange']) {
    assert.ok(ALL_GROUP_COLORS.includes(c), c);
  }
});
