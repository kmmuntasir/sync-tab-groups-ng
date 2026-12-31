<p align="center">
  <img src="docs/store/marquee-1400x560.png" alt="Sync Tab Groups NG: your tabs in groups, one window per group" width="840">
</p>

<h1 align="center">Sync Tab Groups Next Generation</h1>

<p align="center">
  Your tabs in groups, one window per group. Switch, search, back up and sync them across devices.
</p>

<p align="center">
  <a href="https://github.com/kmmuntasir/sync-tab-groups-ng/actions/workflows/ci.yml"><img src="https://github.com/kmmuntasir/sync-tab-groups-ng/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
  <a href="extension/manifest.json"><img src="https://img.shields.io/badge/Manifest-V3-orange.svg" alt="Manifest V3"></a>
  <a href="https://chromewebstore.google.com/detail/nmknbpjenajlllicniihlakmlgfiileb"><img src="https://img.shields.io/badge/Chrome-116%2B-4285F4.svg?logo=googlechrome&amp;logoColor=white" alt="Chrome 116+"></a>
  <a href="https://addons.mozilla.org/addon/sync-tab-groups-ng/"><img src="https://img.shields.io/badge/Firefox-140%2B-FF7139.svg?logo=firefoxbrowser&amp;logoColor=white" alt="Firefox 140+"></a>
</p>

<p align="center">
  <a href="https://kmmuntasir.github.io/sync-tab-groups-ng/"><b>User guide</b></a> ·
  <a href="#install"><b>Install</b></a> ·
  <a href="CHANGELOG.md"><b>Changelog</b></a> ·
  <a href="PRIVACY.md"><b>Privacy</b></a>
</p>

<table align="center">
  <tr>
    <td align="center">
      <a href="https://chromewebstore.google.com/detail/nmknbpjenajlllicniihlakmlgfiileb"><img src="docs/img/chrome-128.png" alt="Chrome" width="96"></a><br>
      <a href="https://chromewebstore.google.com/detail/nmknbpjenajlllicniihlakmlgfiileb"><img src="https://img.shields.io/badge/Get_from-Chrome_Web_Store-4285F4?style=for-the-badge&amp;logo=googlechrome&amp;logoColor=white" alt="Get from Chrome Web Store"></a>
    </td>
    <td align="center">
      <a href="https://addons.mozilla.org/addon/sync-tab-groups-ng/"><img src="docs/img/firefox-128.png" alt="Firefox" width="96"></a><br>
      <a href="https://addons.mozilla.org/addon/sync-tab-groups-ng/"><img src="https://img.shields.io/badge/Get_from-Mozilla_Add--ons-FF7139?style=for-the-badge&amp;logo=firefoxbrowser&amp;logoColor=white" alt="Get from Mozilla Add-ons"></a>
    </td>
  </tr>
</table>

---

**Sync Tab Groups Next Generation** (Sync Tab Groups NG) ties each browser window to a named group
of tabs. Switch to a group and its tabs open in the window. Switch away and they close, but stay
saved for later.

It is a fork of [Sync Tab Groups](https://github.com/Morikko/sync-tab-groups) by
[Eric Masseran (Morikko)](https://github.com/Morikko), ported to Manifest V3 so it runs on current
Chrome and other Chromium browsers (Brave, Edge, Vivaldi, Thorium...), and on Firefox 140 or later. The original is MV2, which
current Chrome no longer runs, and it is no longer maintained.

**Huge respect to Eric: all credit for the idea and the design goes to him.** He built Sync Tab
Groups and maintained it for years, and many people managed their tabs with it every day. This
project exists to keep his work alive.

**Coming from Sync Tab Groups?** Pick the **Classic (Morikko Original)** theme and it looks and works the way you remember. Import a JSON export or a
backup file of the old version in **Preferences > Groups > Import** and your groups are back.

## Screenshots

| Groups in the menu | Groups Manager |
| --- | --- |
| ![Groups in the toolbar menu](docs/store/screenshot-1-groups.png) | ![Groups Manager page](docs/store/screenshot-2-manager.png) |
| **Search groups and tabs** | **Sync across devices** |
| ![Search in the menu](docs/store/screenshot-3-search.png) | ![Sync settings](docs/store/screenshot-4-sync.png) |

<details>
<summary>Dark theme</summary>

![Dark theme](docs/store/screenshot-5-theme.png)

</details>

<details>
<summary>Next Generation theme</summary>

![Next Generation theme](docs/store/screenshot-6-ng-theme.png)

</details>

## Features

- **One window per group.** Name your groups, switch between them, and close a group without
  losing its tabs. Pinned tabs can stay in their group.
- **Groups Manager.** See every group and tab on one page. Move, reorder and rename them by drag
  and drop, side by side in split view. Tick many groups or tabs to delete or move them at once.
- **Search.** Find a group or a tab by title or address, or narrow it to a group with
  `g/<group>`.
- **Keyboard shortcuts.** Open the menu, switch to the next or previous group, and move around the
  menu without a mouse.
- **Backups.** Export and import your groups, automatic backups in the browser or as files, and an
  optional bookmarks backup.
- **Sync across devices** *(new)*. Off by default. Each device keeps its groups in a profile; sync
  two devices to share their groups, or import a copy once. Choose where the data goes:

  | Storage | Sign-in | Notes |
  | --- | --- | --- |
  | Chrome sync (default) | None | `chrome.storage.sync` of the Google account signed in to the browser, up to 100 KB |
  | Bookmarks | None | Synced by the browser with your bookmarks |
  | Local folder | None | Offline, or a Dropbox, OneDrive or Syncthing folder |

- **Two themes** *(new)*. **Next Generation** is a redesigned menu: search first, the
  current window marked in the list, one-click switch, actions on hover, Undo for close and
  delete, and full keyboard use. **Classic (Morikko Original)** keeps the original look and is the default.
  Both come in System (default), Light or Dark.
- **Browser tab groups are kept** *(new)*. Tab groups inside a window are saved with its group,
  with their title, color and collapsed state, and rebuilt when the group opens again. Right-click
  a page to move a tab group to a new group.
- **Fewer permissions.** `bookmarks` is optional: the browser asks for it only when you turn on a
  feature that needs it.
- **Translated** into English, French, Spanish and German, with partial Dutch, Russian and
  Traditional Chinese.

Read the [user guide](https://kmmuntasir.github.io/sync-tab-groups-ng/) for the details.

## Install

**Chrome Web Store:** [Sync Tab Groups NG](https://chromewebstore.google.com/detail/nmknbpjenajlllicniihlakmlgfiileb).

**Firefox Add-ons:** [Sync Tab Groups NG](https://addons.mozilla.org/addon/sync-tab-groups-ng/) (Firefox 140 or later).

**Other Chromium browsers:** Brave and Vivaldi install it from the Chrome Web Store link above. Opera installs it
from there after you add Opera's **Install Chrome Extensions** add-on. In Edge, turn on **Allow extensions from
other stores** when Edge asks, then install it from the same link.
The **Chrome sync** storage syncs only in browsers that sync extension data (Edge does, with a Microsoft account);
elsewhere, use the bookmarks or folder storage.

**From source:**

```bash
git clone https://github.com/kmmuntasir/sync-tab-groups-ng.git
cd sync-tab-groups-ng
npm install
npm run release
```

Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select
`release/build`.

**Firefox, from source:** run `npm run release:firefox`, open `about:debugging#/runtime/this-firefox`,
click **Load Temporary Add-on** and select `release-firefox/build/manifest.json`. A temporary add-on
is removed when Firefox closes.

## What changed from the original

- **Manifest V3:** `action` and a service worker background. Listeners are registered at top level
  and wait for the groups to load. A worker restart keeps the window/group bindings
  (`storage.session`) and a keep-alive stops Chrome from unloading the in-memory state.
- **Downloads** (export, backups, logs) create their file in an offscreen document, because service
  workers have no `URL.createObjectURL`.
- **Firefox 140+** runs the same code, built with `npm run release:firefox`: an event page instead
  of the service worker, and an add-on ID. The old Firefox-only features stay removed: hidden tabs
  (`tabHide`), the group name in the window title and the `sessions` window binding. For those, use
  [Tabs Superpower](https://github.com/officialmmt/tabs-superpower), a Firefox fork of the original.
- **Build:** webpack 5, dart-sass, Babel targeting Chrome 116, `webextension-polyfill` 0.12.
- **Bug fixes** from the [tabs-superpower](https://github.com/officialmmt/tabs-superpower) fork by
  Melih (MIT), commit `af5899f`.

When a closed group was changed on two devices, the newer version wins and the other is kept as a
closed copy named `<group> (conflict: <device>)`. Nothing is lost. See
[CHANGELOG.md](CHANGELOG.md) for the full list.

## Known limits

- A group open in windows on two devices at once is not merged: each window keeps its tabs.
- Folder sync: after a browser restart, the browser may ask to allow the folder access again. The Next Generation menu shows an Allow button for it.
- A device on 0.10.0 or older syncs the tabs without their browser tab group.
- Firefox has no folder sync (no folder access API). Firefox Sync carries the groups only when
  **Add-ons** is on in the Firefox sync settings.

## Development

| Command | What it does |
| --- | --- |
| `npm run build` | Development build in `build/` |
| `npm run watch` | Development build, rebuilt on change |
| `npm run release` | Production build in `release/build` and `release/sync-tab-groups.zip` |
| `npm run build:firefox` | Firefox development build in `build-firefox/` |
| `npm run release:firefox` | Firefox production build in `release-firefox/build` and `release-firefox/sync-tab-groups-firefox.zip` |
| `npm run lint` | ESLint, errors only |
| `npm test` | Sync merge tests (`node --test`) |
| `npm run clean` | Remove the builds |

The source is in `extension/` (background service worker, popup, options, Groups Manager). The
guide website is in `docs/` and served by GitHub Pages.

## Contributing

Bug reports, translations and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md)
first. Report security issues privately, as described in [SECURITY.md](SECURITY.md).

## Privacy

No data goes to the developer: no server, analytics or remote code. Your groups stay in your
browser, or in the sync storage you choose. See [PRIVACY.md](PRIVACY.md).

## Credits

- Original extension and guide: Eric Masseran ([Morikko](https://github.com/Morikko)). Read
  [the story of Sync Tab Groups](https://medium.com/@Morikko/the-story-of-sync-tab-groups-the-web-extension-for-managing-your-tabs-d40ebb1079ec).
- Translations of the original: German (bitkleberAST), Russian (Александр), Spanish
  ([lucas-mancini](https://github.com/lucas-mancini/)), Taiwanese Mandarin (rzfang), French
  (ko-dever).
- Bug fixes: [tabs-superpower](https://github.com/officialmmt/tabs-superpower) by Melih.
- Third-party software: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

[MIT](LICENSE). Copyright 2017 Eric Masseran, 2026 Muntasir Billah Munna.
