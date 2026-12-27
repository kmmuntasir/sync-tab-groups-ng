import React from 'react'
import PropTypes from 'prop-types'
import {AlertDialog, Badge, Box, Button, Callout, DataList, Flex, IconButton, Select, Switch, Table, Text, TextField, Tooltip} from '@radix-ui/themes'
import {ExclamationTriangleIcon, InfoCircledIcon, ReloadIcon, UpdateIcon, Link2Icon, CopyIcon, TrashIcon, Pencil1Icon} from '@radix-ui/react-icons'
import OPTION_CONSTANTS from '../../../background/core/OPTION_CONSTANTS'
import Utils from '../../../background/utils/utils'
import {getFolderHandle, setFolderHandle} from '../../../share/folderHandle'
import {IS_FIREFOX} from '../../../share/browser'
import {Section, Row, CommitField, ConfirmButton, t, timeAgo} from '../parts'

// Rename the profile this device syncs (the device name is a good default)
function RenameProfileButton({current, suggestion, disabled}) {
  const [name, setName] = React.useState(suggestion);
  const valid = name.trim() && name.trim() !== current;
  const rename = () => Utils.sendMessage("Sync:Rename", {name: name.trim()});
  return (
    <AlertDialog.Root onOpenChange={open => open && setName(suggestion)}>
      <AlertDialog.Trigger>
        <Button size="1" variant="ghost" disabled={disabled}><Pencil1Icon/> {t("sync_rename")}</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content maxWidth="440px">
        <AlertDialog.Title>{t("sync_rename_title")}</AlertDialog.Title>
        <AlertDialog.Description size="2">{t("sync_rename_help")}</AlertDialog.Description>
        <form onSubmit={(e) => {
          e.preventDefault();
          if (valid) {
            rename();
            // Close: the Cancel button is the dialog close
            e.currentTarget.querySelector("[data-close]").click();
          }
        }}>
          <TextField.Root mt="3" value={name} onChange={e => setName(e.target.value)} autoFocus aria-label={t("sync_rename_title")}/>
          <Flex gap="3" mt="4" justify="end">
            <AlertDialog.Cancel>
              <Button type="button" variant="soft" color="gray" data-close>{t("ng_cancel")}</Button>
            </AlertDialog.Cancel>
            <Button type="submit" disabled={!valid}>{t("sync_rename")}</Button>
          </Flex>
        </form>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}

RenameProfileButton.propTypes = {
  current: PropTypes.string.isRequired,
  suggestion: PropTypes.string,
  disabled: PropTypes.bool,
};

// Optional permission each storage needs (asked in a click: user gesture)
const PERMISSION = {
  [OPTION_CONSTANTS.SYNC_BOOKMARKS]: "bookmarks",
};

const BACKENDS = IS_FIREFOX ? [
  [OPTION_CONSTANTS.SYNC_CHROME, "sync_backend_firefox", "sync_firefox_help"],
  [OPTION_CONSTANTS.SYNC_BOOKMARKS, "sync_backend_bookmarks", "sync_bookmarks_help"],
] : [
  [OPTION_CONSTANTS.SYNC_CHROME, "sync_backend_chrome", "sync_chrome_help"],
  [OPTION_CONSTANTS.SYNC_BOOKMARKS, "sync_backend_bookmarks", "sync_bookmarks_help"],
  [OPTION_CONSTANTS.SYNC_FOLDER, "sync_backend_folder", "sync_folder_help"],
];

export default class Sync extends React.Component {
  constructor(props) {
    super(props);
    this.state = {status: null, profiles: [], profilesError: null, folderState: "none", folderName: ""};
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
    if (prevProps.options.sync.backend !== this.props.options.sync.backend) this.refreshProfiles();
  }

  onMessage(message) {
    if (message.task === "Sync:Status") {
      const old = this.state.status;
      this.setState({status: message.params.status});
      if (old && old.lastSyncAt !== message.params.status.lastSyncAt) this.refreshProfiles();
    } else if (message.task === "Sync:Profiles" && message.params.backend === this.props.options.sync.backend) {
      this.setState({profiles: message.params.profiles, profilesError: message.params.error || null});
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

  async onEnableChange(enable) {
    if (enable && !(await this.askPermission(this.props.options.sync.backend))) return;
    this.props.onOptionChange("sync-enable", enable);
  }

  async onBackendChange(backend) {
    if (!(await this.askPermission(backend))) return;
    this.props.onOptionChange("sync-backend", backend);
  }

  async onChooseFolder() {
    try {
      await setFolderHandle(await window.showDirectoryPicker({id: "stg-sync", mode: "readwrite"}));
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

  renderStatus() {
    const s = this.state.status;
    const sync = this.props.options.sync;
    if (!s) return null;
    return (
      <Box py="4">
        <DataList.Root>
          <DataList.Item>
            <DataList.Label minWidth="140px">{t("ngo_status")}</DataList.Label>
            <DataList.Value>
              {!sync.enable && <Badge color="gray">{t("ngo_off")}</Badge>}
              {sync.enable && s.running && <Badge color="blue">{t("sync_running")}</Badge>}
              {sync.enable && !s.running && s.lastError && <Badge color="red">{t("ngo_failed")}</Badge>}
              {sync.enable && !s.running && !s.lastError && <Badge color="green">{t("ngo_up_to_date")}</Badge>}
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label minWidth="140px">{t("ngo_synced_profile")}</DataList.Label>
            <DataList.Value>{s.profile}</DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Label minWidth="140px">{t("ngo_last_sync")}</DataList.Label>
            <DataList.Value>
              {s.lastSyncAt ? `${new Date(s.lastSyncAt).toLocaleString()} (${timeAgo(s.lastSyncAt)})` : t("sync_never")}
            </DataList.Value>
          </DataList.Item>
        </DataList.Root>
        {s.lastError && (
          <Callout.Root color="red" mt="3">
            <Callout.Icon><ExclamationTriangleIcon/></Callout.Icon>
            <Callout.Text>{t("sync_error", [s.lastError])}</Callout.Text>
          </Callout.Root>
        )}
      </Box>
    );
  }

  renderFolder() {
    if (this.props.options.sync.backend !== OPTION_CONSTANTS.SYNC_FOLDER) return null;
    return (
      <Row label={t("ngo_sync_folder")} help={this.state.folderName ? t("sync_folder_current", [this.state.folderName]) : t("ngo_no_folder")}>
        {this.state.folderState === "prompt" && <Button onClick={() => this.onAllowFolder()}>{t("sync_folder_allow")}</Button>}
        <Button variant="soft" onClick={() => this.onChooseFolder()}>{t("sync_folder_choose")}</Button>
      </Row>
    );
  }

  renderProfiles() {
    const current = this.props.options.sync.profile;
    return (
      <Section
        title={t("sync_profiles")}
        description={t("ngo_profiles_desc")}
        action={
          <Tooltip content={t("sync_profiles_refresh")}>
            <IconButton variant="soft" aria-label={t("sync_profiles_refresh")} onClick={() => this.refreshProfiles()}><ReloadIcon/></IconButton>
          </Tooltip>
        }>
        {this.state.profilesError && (
          <Callout.Root color="red" my="3">
            <Callout.Icon><ExclamationTriangleIcon/></Callout.Icon>
            <Callout.Text>{t("sync_error", [this.state.profilesError])}</Callout.Text>
          </Callout.Root>
        )}
        {this.state.profiles.length === 0
          ? <Text as="p" size="2" color="gray" py="4">{t("sync_profiles_empty")}</Text>
          : (
            <Box py="3">
              <Table.Root variant="surface" size="2">
                <Table.Header>
                  <Table.Row>
                    <Table.ColumnHeaderCell>{t("ngo_profile")}</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>{t("ngo_last_saved")}</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell justify="end">{t("ngo_actions")}</Table.ColumnHeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {this.state.profiles.map(p => (
                    <Table.Row key={p.profile} align="center">
                      <Table.RowHeaderCell>
                        <Text weight="medium">{p.profile}</Text> {p.profile === current && <Badge ml="1">{t("ngo_synced_here")}</Badge>}
                      </Table.RowHeaderCell>
                      <Table.Cell>
                        <Text size="2" color="gray">{t("ngo_saved_by", [p.device || "?", timeAgo(p.updatedAt)])}</Text>
                      </Table.Cell>
                      <Table.Cell justify="end">
                        {p.profile === current && (
                          <RenameProfileButton current={current}
                            suggestion={this.props.options.sync.device !== current ? this.props.options.sync.device : current}
                            disabled={!this.props.options.sync.enable}/>
                        )}
                        {p.profile !== current && (
                          <Flex gap="2" justify="end">
                            <ConfirmButton
                              size="1"
                              title={t("sync_link")}
                              description={t("sync_link_confirm", [p.profile])}
                              confirm={t("sync_link")}
                              onConfirm={() => Utils.sendMessage("Sync:Link", {profile: p.profile})}>
                              <Link2Icon/> {t("sync_link")}
                            </ConfirmButton>
                            <Button size="1" variant="ghost" onClick={() => Utils.sendMessage("Sync:Import", {profile: p.profile})}>
                              <CopyIcon/> {t("sync_import")}
                            </Button>
                            <ConfirmButton
                              size="1"
                              color="red"
                              variant="ghost"
                              title={t("sync_remove")}
                              description={t("sync_remove_confirm", [p.profile])}
                              confirm={t("sync_remove")}
                              onConfirm={() => Utils.sendMessage("Sync:Remove", {profile: p.profile, backend: this.props.options.sync.backend})}>
                              <TrashIcon/> {t("sync_remove")}
                            </ConfirmButton>
                          </Flex>
                        )}
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Box>
          )}
      </Section>
    );
  }

  render() {
    const sync = this.props.options.sync;
    const backend = BACKENDS.find(([v]) => v === sync.backend) || BACKENDS[0];
    return (
      <>
        <Section
          title={t("sync_title")}
          description={t("ngo_sync_desc")}
          action={<Switch size="3" checked={sync.enable} onCheckedChange={v => this.onEnableChange(v)} aria-label={t("sync_enable")}/>}>
          <Row label={t("sync_storage")} help={t(backend[2])}>
            <Select.Root value={String(sync.backend)} onValueChange={v => this.onBackendChange(Number(v))}>
              <Select.Trigger style={{minWidth: 260}}/>
              <Select.Content>
                {BACKENDS.map(([v, key]) => <Select.Item key={v} value={String(v)}>{t(key)}</Select.Item>)}
              </Select.Content>
            </Select.Root>
          </Row>
          {this.renderFolder()}
          <Row label={t("ngo_device")} help={t("ngo_device_help")}>
            <CommitField value={sync.device} onCommit={v => this.props.onOptionChange("sync-device", v)}/>
          </Row>
          {this.renderStatus()}
          <Flex justify="between" align="center" py="3" gap="3" wrap="wrap">
            <Callout.Root size="1" variant="surface" color="gray">
              <Callout.Icon><InfoCircledIcon/></Callout.Icon>
              <Callout.Text>{t("sync_help_conflict")} {t("sync_help_private")}</Callout.Text>
            </Callout.Root>
            <Button disabled={!sync.enable} onClick={() => Utils.sendMessage("Sync:Now", {})}><UpdateIcon/> {t("sync_now")}</Button>
          </Flex>
        </Section>
        {this.renderProfiles()}
      </>
    );
  }
}

Sync.propTypes = {
  options: PropTypes.object.isRequired,
  onOptionChange: PropTypes.func.isRequired,
};
