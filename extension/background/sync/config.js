/**
 * Google Drive sync needs an OAuth client of type "Web application" from
 * Google Cloud, with the redirect URI https://<extension-id>.chromiumapp.org/
 * and the scope drive.appdata. See docs/google-drive-setup.md.
 * Empty: the Google Drive option is shown as not available in this build.
 */
export const DRIVE_CLIENT_ID = "";
