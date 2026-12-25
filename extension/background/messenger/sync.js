import SyncManager from '../sync/syncManager'
import Utils from '../utils/utils'

const SyncMessenger = {};

function sendProfiles(backend) {
  SyncManager.listProfiles(backend).then(
    profiles => Utils.sendMessage("Sync:Profiles", {backend,
      profiles}),
    e => Utils.sendMessage("Sync:Profiles", {backend,
      profiles: [],
      error: e.message}),
  );
}

// Event from: options page (Sync section)
SyncMessenger.syncMessenger = function(message) {
  const p = message.params || {};
  switch (message.task) {
  case "Sync:GetStatus":
    Utils.sendMessage("Sync:Status", {status: SyncManager.getStatus()});
    break;
  case "Sync:Now":
    SyncManager.syncNow();
    break;
  case "Sync:ListProfiles":
    sendProfiles(p.backend);
    break;
  case "Sync:Remove":
    SyncManager.removeProfile(p.profile, p.backend).then(
      () => sendProfiles(p.backend),
      e => Utils.sendMessage("Sync:Profiles", {backend: p.backend,
        profiles: [],
        error: e.message}),
    );
    break;
  case "Sync:Link":
    SyncManager.link(p.profile);
    break;
  case "Sync:Import":
    SyncManager.importProfile(p.profile);
    break;
  }
}

export default SyncMessenger
