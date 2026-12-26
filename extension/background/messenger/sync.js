import SyncManager from '../sync/syncManager'
import Utils from '../utils/utils'
import OptionManager from '../core/optionmanager'

const SyncMessenger = {};

function sendProfiles(backend, error=undefined) {
  SyncManager.listProfiles(backend).then(
    profiles => Utils.sendMessage("Sync:Profiles", {backend,
      profiles,
      error}),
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
  case "Sync:Rename":
    SyncManager.renameProfile(p.name).then(
      () => sendProfiles(OptionManager.options.sync.backend),
      e => sendProfiles(OptionManager.options.sync.backend, e.message),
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
