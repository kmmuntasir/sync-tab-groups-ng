// MV3 service worker: expose the polyfill as the global `browser`, as the
// <script src="/lib/browser-polyfill.js"> tag does in the extension pages.
import browser from 'webextension-polyfill';

globalThis.browser = browser;
