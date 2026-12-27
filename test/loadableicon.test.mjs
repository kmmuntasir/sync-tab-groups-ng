// Icons the extension pages can load. Run: npm test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import loadableIcon from '../extension/background/utils/loadableIcon.js';

test('keeps web, inline and extension icons', () => {
  for (const url of ['https://a/i.ico', 'http://a/i.png', 'data:image/png;base64,AA', 'chrome-extension://x/i.png', 'moz-extension://x/i.png']) {
    assert.equal(loadableIcon(url), url);
  }
});

test('drops browser icons and missing ones', () => {
  for (const url of ['chrome://branding/content/icon32.png', 'chrome://newtab/icon.png', 'about:blank', 'data:text/html,x', 'undefined', '', null, undefined]) {
    assert.equal(loadableIcon(url), '');
  }
});
