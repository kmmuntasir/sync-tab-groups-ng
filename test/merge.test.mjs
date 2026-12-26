// Merge rules of the sync engine. Run: npm test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeGroups, hashGroup} from '../extension/background/sync/merge.js';

let n = 0;
const newUid = () => `new${++n}`;
const tab = (u, p = 0) => [`https://${u}`, u, p];
const G = (uid, title, tabs, extra = {}) => ({uid, title, tabs, ...extra});
const synced = (...groups) => Object.fromEntries(groups.map(g => [g.uid, hashGroup(g)]));
const run = (o) => mergeGroups({lastSynced: {}, localTombstones: {}, now: 1000, device: 'Laptop', newUid, ...o});
const titles = r => r.snapshotGroups.map(g => g.title);

test('first sync pushes the local groups', () => {
  const r = run({local: [G('a', 'A', [tab('x')])], remote: null});
  assert.deepEqual(titles(r), ['A']);
  assert.equal(r.changedRemote, true);
  assert.deepEqual(r.localOps, []);
});

test('fresh device linked to a profile gets its groups (union)', () => {
  const remote = {groups: [G('a', 'A', [tab('x')], {updatedAt: 5})]};
  const r = run({local: [G('b', 'Here', [tab('y')])], remote});
  assert.deepEqual(titles(r).sort(), ['A', 'Here']);
  assert.deepEqual(r.localOps.map(o => [o.op, o.uid]), [['add', 'a']]);
});

test('nothing changed: no write, no op', () => {
  const g = G('a', 'A', [tab('x')]);
  const remote = {groups: [{...g, updatedAt: 5}], tombstones: {}};
  const r = run({local: [g], remote, lastSynced: synced(g)});
  assert.equal(r.changedRemote, false);
  assert.deepEqual(r.localOps, []);
});

test('remote edit of a closed group updates it here', () => {
  const old = G('a', 'A', [tab('x')]);
  const remote = {groups: [G('a', 'A', [tab('x'), tab('y')], {updatedAt: 900})]};
  const r = run({local: [old], remote, lastSynced: synced(old)});
  assert.deepEqual(r.localOps.map(o => o.op), ['update']);
  assert.equal(r.localOps[0].group.tabs.length, 2);
});

test('local edit is pushed', () => {
  const old = G('a', 'A', [tab('x')]);
  const remote = {groups: [{...old, updatedAt: 1}]};
  const r = run({local: [G('a', 'A2', [tab('x')], {modifiedAt: 999})], remote, lastSynced: synced(old)});
  assert.deepEqual(titles(r), ['A2']);
  assert.equal(r.changedRemote, true);
  assert.deepEqual(r.localOps, []);
});

test('group open here wins even if the remote changed', () => {
  const old = G('a', 'A', [tab('x')]);
  const remote = {groups: [G('a', 'A', [tab('z')], {updatedAt: 999})]};
  const r = run({local: [{...old, open: true}], remote, lastSynced: synced(old)});
  assert.deepEqual(r.snapshotGroups[0].tabs, [tab('x')]);
  assert.deepEqual(r.localOps, []);
});

test('both edited: newer wins, older kept as a conflict copy', () => {
  const old = G('a', 'A', [tab('x')]);
  const remote = {device: 'Desktop', groups: [G('a', 'A', [tab('remote')], {updatedAt: 900})]};
  const r = run({local: [G('a', 'A', [tab('local')], {modifiedAt: 500})], remote, lastSynced: synced(old)});
  assert.deepEqual(r.localOps.map(o => o.op), ['update', 'add']);
  assert.deepEqual(r.snapshotGroups[0].tabs, [tab('remote')]);
  assert.equal(r.snapshotGroups[1].title, 'A (conflict: Laptop)');
  assert.deepEqual(r.snapshotGroups[1].tabs, [tab('local')]);
});

test('deleted remotely and unchanged here: removed here', () => {
  const g = G('a', 'A', [tab('x')]);
  const r = run({local: [g], remote: {groups: [], tombstones: {a: 800}}, lastSynced: synced(g)});
  assert.deepEqual(r.localOps, [{op: 'remove', uid: 'a'}]);
  assert.deepEqual(titles(r), []);
});

test('deleted remotely but edited here after: kept', () => {
  const old = G('a', 'A', [tab('x')]);
  const r = run({local: [G('a', 'A', [tab('y')], {modifiedAt: 900})], remote: {groups: [], tombstones: {a: 800}}, lastSynced: synced(old)});
  assert.deepEqual(titles(r), ['A']);
  assert.equal(r.tombstones.a, undefined);
});

test('deleted here: dropped from the profile with a tombstone', () => {
  const g = G('a', 'A', [tab('x')]);
  const r = run({local: [], remote: {groups: [{...g, updatedAt: 1}]}, lastSynced: synced(g), localTombstones: {a: 900}});
  assert.deepEqual(titles(r), []);
  assert.equal(r.tombstones.a, 900);
  assert.equal(r.changedRemote, true);
  assert.deepEqual(r.localOps, []);
});

test('deleted here but edited remotely after: restored here', () => {
  const g = G('a', 'A', [tab('x')]);
  const remote = {groups: [G('a', 'A', [tab('y')], {updatedAt: 950})]};
  const r = run({local: [], remote, lastSynced: synced(g), localTombstones: {a: 900}});
  assert.deepEqual(r.localOps.map(o => o.op), ['add']);
});

test('old tombstones expire', () => {
  const r = run({local: [], remote: {groups: [], tombstones: {a: 1}}, now: 40 * 24 * 3600 * 1000});
  assert.deepEqual(r.tombstones, {});
});

test('both edited, local newer: the remote version is kept as a copy named after its device', () => {
  const old = G('a', 'A', [tab('x')]);
  const remote = {device: 'Desktop', groups: [G('a', 'A', [tab('remote')], {updatedAt: 500})]};
  const r = run({local: [G('a', 'A', [tab('local')], {modifiedAt: 900})], remote, lastSynced: synced(old)});
  assert.deepEqual(r.snapshotGroups[0].tabs, [tab('local')]);
  assert.equal(r.snapshotGroups[1].title, 'A (conflict: Desktop)');
});

test('group color travels both ways', () => {
  const pushed = run({local: [G('a', 'A', [tab('x')], {color: 'blue'})], remote: null});
  assert.equal(pushed.snapshotGroups[0].color, 'blue');
  const lastSynced = synced(G('a', 'A', [tab('x')], {color: 'blue'}));
  const pulled = run({local: [G('a', 'A', [tab('x')], {color: 'blue'})],
    remote: {groups: [G('a', 'A', [tab('x')], {color: 'red', updatedAt: 5})], tombstones: {}}, lastSynced});
  assert.equal(pulled.localOps[0].op, 'update');
  assert.equal(pulled.localOps[0].group.color, 'red');
});
