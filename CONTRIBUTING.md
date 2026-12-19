# Contributing

Thanks for helping.

## Setup

```bash
git clone https://github.com/kmmuntasir/sync-tab-groups-ng.git
cd sync-tab-groups-ng
npm install
npm run build
```

Load `build/` as an unpacked extension (`chrome://extensions`, Developer mode). Use `npm run watch` to rebuild on change, then reload the extension.

## Checks

- `npm run lint`: no errors.
- `npm test`: the sync merge tests.
- `npm run release`: the production build in `release/build` and the store zip.

## Pull requests

- Keep each PR focused on one change.
- CI must pass.
- Use `feat:` or `fix:` commit prefixes; the release workflow builds the changelog from them.
- Say how you tested it (browser and version).
- Never commit OAuth client secrets or personal data. The Drive client ID in `extension/background/sync/config.js` is not a secret.

## Translations

Strings are in `extension/_locales/<lang>/messages.json`. Copy `en/messages.json` for a new language, or add the missing keys to an existing one.

By contributing you agree your work is licensed under the MIT License.

## Releases

Maintainers: Actions → **Release** → Run workflow, with `patch`, `minor`, `major` or `x.y.z`. Commit subjects like `feat: ...` and `fix: ...` become changelog entries. An `## [Unreleased]` section in `CHANGELOG.md` is used instead, renamed to the new version with the release date. A version already present is used as written.

The first release keeps the current version: run it with `0.9.0`.
