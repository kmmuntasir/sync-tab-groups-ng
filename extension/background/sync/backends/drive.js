/**
 * Google Drive, hidden app data folder (scope drive.appdata: the extension only
 * sees its own files). One JSON file per profile.
 * Sign-in with chrome.identity.launchWebAuthFlow: works in every Chromium
 * browser, not only Google Chrome. Needs the optional "identity" permission.
 */
import {DRIVE_CLIENT_ID} from '../config'

const API = "https://www.googleapis.com/drive/v3/files";
const UPLOAD = "https://www.googleapis.com/upload/drive/v3/files";
const SCOPE = "https://www.googleapis.com/auth/drive.appdata";
const FILE_PREFIX = "stg-profile-";

export class NeedsSignIn extends Error {}

async function getToken({interactive=false}={}) {
  const {driveToken} = await chrome.storage.session.get("driveToken");
  if (driveToken && driveToken.expiresAt > Date.now() + 60000) return driveToken.token;
  if (!chrome.identity) throw new NeedsSignIn("Sign in to Google Drive in Preferences > Sync");

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: DRIVE_CLIENT_ID,
    response_type: "token",
    redirect_uri: chrome.identity.getRedirectURL(),
    scope: SCOPE,
    ...(interactive ? {} : {prompt: "none"}),
  });
  let redirect;
  try {
    redirect = await chrome.identity.launchWebAuthFlow({url: url.href,
      interactive});
  } catch (e) {
    throw new NeedsSignIn("Sign in to Google Drive in Preferences > Sync (" + e.message + ")");
  }
  const params = new URLSearchParams(new URL(redirect).hash.slice(1));
  if (!params.get("access_token")) throw new NeedsSignIn(params.get("error") || "Google sign-in failed");
  const token = params.get("access_token");
  await chrome.storage.session.set({driveToken: {
    token,
    expiresAt: Date.now() + Number(params.get("expires_in") || 3600) * 1000,
  }});
  return token;
}

async function api(url, options={}) {
  const send = async(token) => fetch(url, Object.assign({}, options, {
    headers: Object.assign({Authorization: "Bearer " + token}, options.headers || {}),
  }));
  let res = await send(await getToken());
  if (res.status === 401) { // expired: one silent renewal
    await chrome.storage.session.remove("driveToken");
    res = await send(await getToken());
  }
  if (!res.ok) throw new Error(`Google Drive error ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res;
}

async function findFiles() {
  const q = encodeURIComponent(`name contains '${FILE_PREFIX}' and trashed = false`);
  const res = await api(`${API}?spaces=appDataFolder&q=${q}&fields=files(id,name,appProperties)&pageSize=1000`);
  return (await res.json()).files || [];
}

const fileName = profile => FILE_PREFIX + encodeURIComponent(profile) + ".json";

const DriveBackend = {
  id: "drive",

  async available() {
    if (!DRIVE_CLIENT_ID) return {ok: false,
      reason: "not-configured"};
    if (!chrome.identity) return {ok: false,
      reason: "permission"};
    try {
      await getToken();
      return {ok: true};
    } catch (e) {
      return {ok: false,
        reason: "sign-in"};
    }
  },

  // From the options page (user gesture): consent screen
  signIn: () => getToken({interactive: true}),

  async signOut() {
    await chrome.storage.session.remove("driveToken");
  },

  async list() {
    return (await findFiles()).map(f => ({
      profile: decodeURIComponent(f.name.slice(FILE_PREFIX.length, -".json".length)),
      device: f.appProperties && f.appProperties.device,
      updatedAt: Number(f.appProperties && f.appProperties.updatedAt) || 0,
    }));
  },

  async read(profile) {
    const file = (await findFiles()).find(f => f.name === fileName(profile));
    if (!file) return null;
    return (await api(`${API}/${file.id}?alt=media`)).json();
  },

  async write(snapshot) {
    const file = (await findFiles()).find(f => f.name === fileName(snapshot.profile));
    const metadata = {
      name: fileName(snapshot.profile),
      mimeType: "application/json",
      appProperties: {device: snapshot.device,
        updatedAt: String(snapshot.updatedAt)},
    };
    if (!file) metadata.parents = ["appDataFolder"];
    const boundary = "stg" + Date.now();
    const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`
      + JSON.stringify(metadata)
      + `\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n`
      + JSON.stringify(snapshot)
      + `\r\n--${boundary}--`;
    await api(`${UPLOAD}${file ? "/" + file.id : ""}?uploadType=multipart`, {
      method: file ? "PATCH" : "POST",
      headers: {"Content-Type": `multipart/related; boundary=${boundary}`},
      body,
    });
  },
};

export default DriveBackend
