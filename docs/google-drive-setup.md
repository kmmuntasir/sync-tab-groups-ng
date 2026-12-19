# Google Drive sync setup

The Google Drive storage of **Preferences > Sync** needs a Google OAuth client
ID. Builds without one show "Google Drive is not configured in this version".
The other storages (browser sync, bookmarks, folder) need no setup.

## 1. Get a stable extension ID

The OAuth redirect URI contains the extension ID, so the ID must not change.

- Chrome Web Store build: use the ID of the store listing. It is shown in the
  developer dashboard after the first upload, before publishing.
- Unpacked build: the ID depends on the folder path. To fix it, add the public
  key of the store item as `"key"` in `extension/manifest.json` (dashboard >
  Package > Public key). Remove the key again before you upload to the store.

## 2. Create the OAuth client

1. Open <https://console.cloud.google.com/> and create a project, for example
   `Sync Tab Groups NG` (project names are limited to 30 characters).
2. **APIs & Services > Library**: enable the **Google Drive API**.
3. **APIs & Services > OAuth consent screen**:
   - User type: **External**.
   - App name, support email and developer email: your own.
   - Scopes: add `https://www.googleapis.com/auth/drive.appdata` only.
   - While the app is in **Testing**, add the Google accounts that will use
     it as test users. Publish the app to let anyone sign in.
4. **APIs & Services > Credentials > Create credentials > OAuth client ID**:
   - Application type: **Web application**.
   - Authorized redirect URI: `https://<extension-id>.chromiumapp.org/`
     (with the final `/`).

The client type is **Web application**, not **Chrome extension**: the sign-in
uses `chrome.identity.launchWebAuthFlow`, which works in every Chromium
browser, not only in Google Chrome.

## 3. Put the client ID in the build

Edit `extension/background/sync/config.js`:

```js
export const DRIVE_CLIENT_ID = "1234567890-abc.apps.googleusercontent.com";
```

Then build: `npm run release`.

The client ID is not a secret: the implicit flow uses no client secret.

## What the extension can see

The scope `drive.appdata` gives access only to a hidden folder that belongs to
this extension. The extension cannot see the other files of the Drive. The
user can delete its data in Drive > Settings > Manage apps.

Each profile is one file, `stg-profile-<profile>.json`.

## Notes

- The access token lasts one hour. The extension renews it without a prompt
  while the user stays signed in to Google in the browser. If the renewal
  fails, the sync shows "Sign in to Google Drive in Preferences > Sync".
- Sign in once on each computer.
