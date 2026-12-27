// Wait for the end of a download. Run: npm test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import waitDownload from '../extension/background/utils/waitDownload.js';

function fakeEvent() {
  const listeners = new Set();
  return {
    addListener: f => listeners.add(f),
    removeListener: f => listeners.delete(f),
    fire: x => [...listeners].forEach(f => f(x)),
    listeners,
  };
}

function setup(state) {
  const downloads = {
    onChanged: fakeEvent(),
    onErased: fakeEvent(),
    search: async() => state ? [{id: 1, state}] : [],
  };
  globalThis.browser = {downloads};
  return downloads;
}

const isPending = async(p) => await Promise.race([p, new Promise(r => setImmediate(r, 'pending'))]) === 'pending';

test('waits while the save dialog is open, however long', async(t) => {
  t.mock.timers.enable({apis: ['setTimeout', 'setInterval']});
  const downloads = setup('in_progress');
  const p = waitDownload(1);
  assert.equal(await isPending(p), true);
  t.mock.timers.tick(60 * 60 * 1000); // the 6 seconds limit closed the export window
  downloads.onChanged.fire({id: 1, filename: {current: '/x.json'}});
  downloads.onChanged.fire({id: 2, state: {current: 'complete'}});
  assert.equal(await isPending(p), true);
  downloads.onChanged.fire({id: 1, state: {current: 'complete'}});
  assert.equal(await p, true);
  assert.equal(downloads.onChanged.listeners.size + downloads.onErased.listeners.size, 0);
});

test('a canceled dialog is not a saved file', async() => {
  const downloads = setup('in_progress');
  const p = waitDownload(1);
  await isPending(p);
  downloads.onChanged.fire({id: 1, state: {current: 'interrupted'}});
  assert.equal(await p, false);
});

test('already finished, or gone', async() => {
  setup('complete');
  assert.equal(await waitDownload(1), true);
  setup('interrupted');
  assert.equal(await waitDownload(1), false);
  setup(null);
  assert.equal(await waitDownload(1), false);
});
