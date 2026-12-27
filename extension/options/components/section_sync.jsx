import React from 'react'
import PropTypes from 'prop-types'

import SubSection from './subsection'
import OptionSelect from '../../share/components/forms/optionselect'
import NiceCheckbox from '../../share/components/forms/nicecheckbox'
import OptionButton from '../../share/components/forms/optionbutton'
import TextInput from '../../share/components/forms/textinput'
import OPTION_CONSTANTS from '../../background/core/OPTION_CONSTANTS'
import Utils from '../../background/utils/utils'
import {getFolderHandle, setFolderHandle} from '../../share/folderHandle'
import {IS_FIREFOX} from '../../share/browser'

const msg = (key, ...subs) => browser.i18n.getMessage(key, subs);

// Optional permission each storage needs (asked in a click: user gesture)
const PERMISSION = {
  [OPTION_CONSTANTS.SYNC_BOOKMARKS]: "bookmarks",
};

class SyncSection extends React.Component {
  constructor(props) {
    super(props);
    this.state = {status: null,
      profiles: [],
      profilesError: null,
      folderState: "none"};
    this.onMessage = this.onMessage.bind(this);
  }

  componentDidMount() {
    browser.runtime.onMessage.addListener(this.onMessage);
    Utils.sendMessage("Sync:GetStatus", {});
    this.refreshProfiles();
    this.refreshFolderState();
  }

  componentWillUnmount() {
    browser.runtime.onMessage.removeListener(this.onMessage);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.options.sync.backend !== this.props.options.sync.backend) {
      this.refreshProfiles();
    }
  }

  onMessage(message) {
    if (message.task === "Sync:Status") {
      const old = this.state.status;
      this.setState({status: message.params.status});
      if (old && old.lastSyncAt !== message.params.status.lastSyncAt) this.refreshProfiles();
    } else if (message.task === "Sync:Profiles"
        && message.params.backend === this.props.options.sync.backend) {
      this.setState({profiles: message.params.profiles,
        profilesError: message.params.error || null});
    }
  }

  refreshProfiles() {
    Utils.sendMessage("Sync:ListProfiles", {backend: this.props.options.sync.backend});
  }

  async refreshFolderState() {
    const handle = await getFolderHandle();
    this.setState({
      folderState: handle ? await handle.queryPermission({mode: "readwrite"}) : "none",
      folderName: handle ? handle.name : "",
    });
  }

  async askPermission(backend) {
    const permission = PERMISSION[backend];
    return !permission || browser.permissions.request({permissions: [permission]});
  }

  async onEnableChange(id, enable) {
    if (enable && !(await this.askPermission(this.props.options.sync.backend))) return;
    this.props.onOptionChange("sync-enable", enable);
  }

  async onBackendChange(id, backend) {
    if (!(await this.askPermission(backend))) return;
    this.props.onOptionChange("sync-backend", backend);
  }

  async onChooseFolder() {
    try {
      const handle = await window.showDirectoryPicker({id: "stg-sync",
        mode: "readwrite"});
      await setFolderHandle(handle);
    } catch (e) {
      return; // Picker closed
    }
    await this.refreshFolderState();
    this.refreshProfiles();
    Utils.sendMessage("Sync:Now", {});
  }

  async onAllowFolder() {
    const handle = await getFolderHandle();
    if (handle) await handle.requestPermission({mode: "readwrite"});
    await this.refreshFolderState();
    this.refreshProfiles();
    Utils.sendMessage("Sync:Now", {});
  }

  onRemove(profile) {
    if (confirm(msg("sync_remove_confirm", profile))) {
      Utils.sendMessage("Sync:Remove", {profile,
        backend: this.props.options.sync.backend});
    }
  }

  onRename() {
    const sync = this.props.options.sync;
    const name = prompt(msg("sync_rename_help"), sync.device !== sync.profile ? sync.device : sync.profile);
    if (name && name.trim() && name.trim() !== sync.profile) Utils.sendMessage("Sync:Rename", {name: name.trim()});
  }

  onLink(profile) {
    if (confirm(msg("sync_link_confirm", profile))) {
      Utils.sendMessage("Sync:Link", {profile});
    }
  }

  getBackendHelp() {
    const backend = this.props.options.sync.backend;
    switch (backend) {
    case OPTION_CONSTANTS.SYNC_CHROME:
      return <p>{msg(IS_FIREFOX ? "sync_firefox_help" : "sync_chrome_help")}</p>;
    case OPTION_CONSTANTS.SYNC_BOOKMARKS:
      return <p>{msg("sync_bookmarks_help")}</p>;
    case OPTION_CONSTANTS.SYNC_FOLDER:
      return (
        <div>
          <p>{msg("sync_folder_help")}</p>
          {this.state.folderName && <p>{msg("sync_folder_current", this.state.folderName)}</p>}
          <div className="double-buttons">
            <OptionButton title={msg("sync_folder_choose")} onClick={this.onChooseFolder.bind(this)} highlight={true}/>
            {this.state.folderState === "prompt"
              && <OptionButton title={msg("sync_folder_allow")} onClick={this.onAllowFolder.bind(this)} highlight={true}/>}
          </div>
        </div>);
    }
  }

  getStatus() {
    const s = this.state.status;
    if (!s) return null;
    const last = s.lastSyncAt ? new Date(s.lastSyncAt).toLocaleString() : msg("sync_never");
    return (
      <div className="sync-status">
        <p>{msg("sync_profile_current", s.profile)}</p>
        <p>{s.running ? msg("sync_running") : msg("sync_last", last)}</p>
        {s.lastError && <p className="sync-error">{msg("sync_error", s.lastError)}</p>}
        <OptionButton
          title={msg("sync_now")}
          onClick={() => Utils.sendMessage("Sync:Now", {})}
          highlight={this.props.options.sync.enable}
          disabled={!this.props.options.sync.enable}/>
      </div>);
  }

  getProfiles() {
    const current = this.props.options.sync.profile;
    return (
      <div>
        {this.state.profilesError && <p className="sync-error">{msg("sync_error", this.state.profilesError)}</p>}
        {!this.state.profiles.length && <p>{msg("sync_profiles_empty")}</p>}
        <ul className="sync-profiles">
          {this.state.profiles.map(p => (
            <li key={p.profile}>
              <div>
                <b>{p.profile}</b> {p.profile === current && msg("sync_this_device")}
                <br/>
                <small>{msg("sync_by_device", p.device || "?", new Date(p.updatedAt).toLocaleString())}</small>
              </div>
              {p.profile === current && this.props.options.sync.enable && (
                <div className="double-buttons">
                  <OptionButton title={msg("sync_rename")} onClick={() => this.onRename()}/>
                </div>)}
              {p.profile !== current && (
                <div className="double-buttons">
                  <OptionButton title={msg("sync_link")} onClick={() => this.onLink(p.profile)} highlight={true}/>
                  <OptionButton
                    title={msg("sync_import")}
                    onClick={() => Utils.sendMessage("Sync:Import", {profile: p.profile})}
                    highlight={true}/>
                  <OptionButton title={msg("sync_remove")} onClick={() => this.onRemove(p.profile)}/>
                </div>)}
            </li>))}
        </ul>
        <OptionButton title={msg("sync_profiles_refresh")} onClick={this.refreshProfiles.bind(this)}/>
      </div>);
  }

  render() {
    const sync = this.props.options.sync;
    return (
      <div className={"option-section " + (this.props.selected === "sync" ? "visible" : "invisible")}>
        <h1 className="section-title">{msg("options_sync")}</h1>
        <SubSection
          title={msg("sync_title")}
          tooltip={
            <ul>
              <li>{msg("sync_help_profile")}</li>
              <li>{msg("sync_help_link")}</li>
              <li>{msg("sync_help_import")}</li>
              <li>{msg("sync_help_conflict")}</li>
              <li>{msg("sync_help_private")}</li>
            </ul>
          }
          content={
            <div>
              <NiceCheckbox
                checked={sync.enable}
                label={msg("sync_enable")}
                onCheckChange={this.onEnableChange.bind(this)}
                id="sync-enable"/>
              <OptionSelect
                selected={sync.backend}
                label={msg("sync_storage")}
                onValueChange={this.onBackendChange.bind(this)}
                id="sync-backend"
                choices={[
                  {value: OPTION_CONSTANTS.SYNC_CHROME,
                    label: msg(IS_FIREFOX ? "sync_backend_firefox" : "sync_backend_chrome")},
                  {value: OPTION_CONSTANTS.SYNC_BOOKMARKS,
                    label: msg("sync_backend_bookmarks")},
                  ...(IS_FIREFOX ? [] : [{value: OPTION_CONSTANTS.SYNC_FOLDER,
                    label: msg("sync_backend_folder")}]),
                ]}/>
              {this.getBackendHelp()}
              <TextInput
                label={msg("sync_device")}
                id="sync-device"
                onChange={this.props.onOptionChange}
                name={sync.device}/>
              {this.getStatus()}
            </div>
          }/>
        <SubSection title={msg("sync_profiles")} content={this.getProfiles()}/>
      </div>
    );
  }
}

SyncSection.propTypes = {
  options: PropTypes.object.isRequired,
  onOptionChange: PropTypes.func,
  selected: PropTypes.string,
};

export default SyncSection
