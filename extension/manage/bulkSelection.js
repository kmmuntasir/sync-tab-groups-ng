/**
 * Selection of one side of the Groups Manager: a Set of keys, one per ticked
 * tab, or one per ticked group when the group is empty. Never changed in place.
 * Keys use the ids, not the positions: when the groups change elsewhere, a key
 * can stop matching, but it never points to another tab.
 */
const tabKey = (group, tab) => group.id + ":" + tab.id;
const groupKeys = (group) => group.tabs.length
  ? group.tabs.map(tab => tabKey(group, tab))
  : [group.id + ":"];

// All ticked: untick all. Else tick all.
function toggleKeys(selection, keys) {
  const next = new Set(selection);
  const remove = keys.every(key => next.has(key));
  keys.forEach(key => remove ? next.delete(key) : next.add(key));
  return next;
}

function toggleTab(selection, group, tabIndex) {
  return toggleKeys(selection, [tabKey(group, group.tabs[tabIndex])]);
}

/**
 * @param {Set} selection
 * @param {Group} group
 * @param {Array<boolean>} visibleTabs - during a tab search: only the tabs shown are ticked
 * @returns {Set}
 */
function toggleGroup(selection, group, visibleTabs) {
  const keys = groupKeys(group);
  return toggleKeys(selection, visibleTabs ? keys.filter((_, i) => visibleTabs[i]) : keys);
}

// Format of the selectionFilter of GroupList
function toFilter(selection, groups) {
  const filter = {};
  for (const group of groups) {
    const tabs = group.tabs.map(tab => selection.has(tabKey(group, tab)));
    filter[group.id] = {
      tabs,
      selected: tabs.filter(Boolean).length,
      whole: groupKeys(group).every(key => selection.has(key)),
    };
  }
  return filter;
}

/**
 * @param {Set} selection
 * @param {Array<Group>} groups
 * @returns {{groupIds: Array<number>, tabs: Array<{groupId: number, tabIds: Array}>, tabsCount: number}}
 *   groupIds: groups with everything ticked. tabs: every ticked tab, theirs included
 */
function summarize(selection, groups) {
  const groupIds = [];
  const tabs = [];
  let tabsCount = 0;
  for (const group of groups) {
    const tabIds = group.tabs.filter(tab => selection.has(tabKey(group, tab))).map(tab => tab.id);
    if (groupKeys(group).every(key => selection.has(key))) groupIds.push(group.id);
    if (tabIds.length) tabs.push({groupId: group.id, tabIds});
    tabsCount += tabIds.length;
  }
  return {groupIds, tabs, tabsCount};
}

// Ticked tabs that can move to the target: not its own, no mix of private and normal
function countMovable(selection, groups, target) {
  return summarize(
    selection,
    groups.filter(g => g.id !== target.id && Boolean(g.incognito) === Boolean(target.incognito))
  ).tabsCount;
}

export {
  toggleTab,
  toggleGroup,
  toFilter,
  summarize,
  countMovable,
}
