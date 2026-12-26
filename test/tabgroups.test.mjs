// Browser tab groups in the sync snapshot. Run: npm test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {packTabs, unpackTabs, hashGroup} from '../extension/background/sync/merge.js';

const blue = {title: 'Docs', color: 'blue', collapsed: true};
const red = {title: '', color: 'red', collapsed: false};
const tabs = [
  {url: 'https://a', title: 'A', pinned: true, groupId: 7, tabGroup: blue}, // pinned: never grouped
  {url: 'https://b', title: 'B', pinned: false, groupId: 7, tabGroup: blue},
  {url: 'https://c', title: 'C', pinned: false, groupId: 9, tabGroup: red},
  {url: 'https://d', title: 'D', pinned: false, groupId: 7, tabGroup: blue},
  {url: 'https://e', title: 'E', pinned: false, groupId: -1},
];

test('packs tab groups with a number per group', () => {
  assert.deepEqual(packTabs(tabs), [
    ['https://a', 'A', 1],
    ['https://b', 'B', 0, [0, 'Docs', 'blue', 1]],
    ['https://c', 'C', 0, [1, '', 'red', 0]],
    ['https://d', 'D', 0, [0, 'Docs', 'blue', 1]],
    ['https://e', 'E', 0],
  ]);
});

test('unpack gives back what openListOfTabs needs', () => {
  const back = unpackTabs(packTabs(tabs));
  assert.deepEqual(back[1], {url: 'https://b', title: 'B', pinned: false, groupId: 0, tabGroup: blue});
  assert.equal(back[3].groupId, back[1].groupId);
  assert.notEqual(back[2].groupId, back[1].groupId);
  assert.deepEqual(back[4], {url: 'https://e', title: 'E', pinned: false});
  // packing again is stable: no change seen after a sync
  assert.deepEqual(packTabs(back), packTabs(tabs));
});

test('a group without tab groups keeps the 0.10 hash', () => {
  const plain = [{url: 'https://x', title: 'X', pinned: false}];
  const old = hashGroup({title: 'G', tabs: [['https://x', 'X', 0]]});
  assert.equal(hashGroup({title: 'G', tabs: packTabs(plain)}), old);
});

test('a 0.10 device reads the tuples it knows', () => {
  const [url, title, pinned] = packTabs(tabs)[1];
  assert.deepEqual([url, title, pinned], ['https://b', 'B', 0]);
});

test('group color: no color keeps the old hash, a color changes it', () => {
  const g = {title: 'G', tabs: [['https://x', 'X', 0]]};
  const old = hashGroup(g);
  assert.equal(hashGroup({...g, color: undefined}), old);
  assert.notEqual(hashGroup({...g, color: 'blue'}), old);
  assert.notEqual(hashGroup({...g, color: 'blue'}), hashGroup({...g, color: 'red'}));
});
