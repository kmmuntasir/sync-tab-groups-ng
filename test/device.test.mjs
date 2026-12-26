// Default device name. Run: npm test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {browserName} from '../extension/background/sync/device.js';

const b = (...names) => names.map((brand) => ({brand, version: '1'}));

test('browser name from the user agent brands', () => {
  assert.equal(browserName(b('Not_A Brand', 'Chromium', 'Google Chrome')), 'Chrome');
  assert.equal(browserName(b('Microsoft Edge', 'Chromium', 'Not)A;Brand')), 'Edge');
  assert.equal(browserName(b('Brave', 'Chromium', 'Not/A)Brand')), 'Brave');
  assert.equal(browserName(b('Chromium', 'Not A(Brand')), 'Chromium');
  assert.equal(browserName([]), 'Chrome');
});
