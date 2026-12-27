// Bulk selection of the Groups Manager. Run: npm test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {toggleTab, toggleGroup, toFilter, summarize, countMovable} from '../extension/manage/bulkSelection.js';

const a = {id: 1, tabs: [{id: 10}, {id: 11}, {id: 12}]};
const b = {id: 2, tabs: [{id: 'x'}, {id: 'y'}]};
const empty = {id: 3, tabs: []};
const secret = {id: 4, incognito: true, tabs: [{id: 40}]};
const groups = [a, b, empty, secret];

test('ticks a group, then unticks it', () => {
  const all = toggleGroup(new Set(), a);
  assert.deepEqual(summarize(all, groups), {groupIds: [1], tabs: [{groupId: 1, tabIds: [10, 11, 12]}], tabsCount: 3});
  assert.equal(toggleGroup(all, a).size, 0);
});

test('a partly ticked group is not a group to delete', () => {
  const some = toggleTab(new Set(), a, 1);
  assert.deepEqual(summarize(some, groups), {groupIds: [], tabs: [{groupId: 1, tabIds: [11]}], tabsCount: 1});
  assert.deepEqual(toFilter(some, groups)[1], {tabs: [false, true, false], selected: 1, whole: false});
  assert.deepEqual(summarize(toggleGroup(some, a), groups).groupIds, [1]);
});

test('an empty group can be ticked', () => {
  const s = toggleGroup(new Set(), empty);
  assert.deepEqual(summarize(s, groups), {groupIds: [3], tabs: [], tabsCount: 0});
  assert.equal(toFilter(s, groups)[3].whole, true);
});

test('during a search only the tabs shown are ticked', () => {
  const s = toggleGroup(new Set(), a, [true, false, true]);
  assert.deepEqual(summarize(s, groups), {groupIds: [], tabs: [{groupId: 1, tabIds: [10, 12]}], tabsCount: 2});
});

test('the ticks follow the tabs when the groups change', () => {
  const s = toggleGroup(new Set(), a);
  const changed = {id: 1, tabs: [{id: 99}, {id: 12}, {id: 10}]};
  assert.deepEqual(summarize(s, [changed]), {groupIds: [], tabs: [{groupId: 1, tabIds: [12, 10]}], tabsCount: 2});
});

test('counts the tabs that can move to a group', () => {
  let s = toggleGroup(toggleTab(new Set(), a, 0), b);
  assert.equal(countMovable(s, groups, a), 2);
  assert.equal(countMovable(s, groups, b), 1);
  assert.equal(countMovable(s, groups, empty), 3);
  assert.equal(countMovable(s, groups, secret), 0);
});
