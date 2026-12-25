import React from 'react'
import PropTypes from 'prop-types'
import * as ReactRedux from 'react-redux'
import {Badge, Box, Button, Checkbox, Flex, IconButton, Switch, Table, Text, Tooltip} from '@radix-ui/themes'
import {DownloadIcon, UploadIcon, ResetIcon, TrashIcon, BookmarkIcon} from '@radix-ui/react-icons'
import OPTION_CONSTANTS from '../../../background/core/OPTION_CONSTANTS'
import readJsonFile from '../../../background/utils/readJsonFile'
import {Section, Row, CommitField, ConfirmButton, t, timeAgo} from '../parts'

const PAGE = 8;

class BackupsStandalone extends React.Component {
  constructor(props) {
    super(props);
    this.state = {showAll: false};
    this.fileRef = React.createRef();
  }

  async onFile(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    try {
      this.props.onImportClick({content: await readJsonFile(file), filename: file.name});
    } catch (e) {
      console.error(e);
    }
  }

  // permissions.request must run in the click handler (user gesture)
  async onBookmarksSync(enable) {
    if (enable && !(await browser.permissions.request({permissions: ["bookmarks"]}))) return;
    this.props.onOptionChange("bookmarks-sync", enable);
  }

  async onBookmarksSaveNow() {
    if (await browser.permissions.request({permissions: ["bookmarks"]})) this.props.onBackUpClick();
  }

  renderBackupTable() {
    const list = Object.entries(this.props.backupList || {}).sort((a, b) => b[1].date - a[1].date);
    if (list.length === 0) {
      return <Text as="p" size="2" color="gray" py="4">{t("ngo_no_backups")}</Text>;
    }
    const shown = this.state.showAll ? list : list.slice(0, PAGE);
    return (
      <Box py="3">
        <Table.Root variant="surface" size="2">
          <Table.Header>
            <Table.Row>
              <Table.ColumnHeaderCell>{t("ngo_backup_date")}</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell>{t("ngo_backup_content")}</Table.ColumnHeaderCell>
              <Table.ColumnHeaderCell justify="end">{t("ngo_actions")}</Table.ColumnHeaderCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {shown.map(([id, backup], i) => (
              <Table.Row key={id} align="center">
                <Table.RowHeaderCell>
                  <Flex direction="column">
                    <Text size="2" weight="medium">
                      {new Date(backup.date).toLocaleString()} {i === 0 && <Badge color="green" ml="1">{t("ngo_latest")}</Badge>}
                    </Text>
                    <Text size="1" color="gray">{timeAgo(backup.date)}</Text>
                  </Flex>
                </Table.RowHeaderCell>
                <Table.Cell>
                  <Text size="2" color="gray">
                    {backup.groups === undefined ? "—" : t("ngo_backup_counts", [String(backup.groups), String(backup.tabs)])}
                  </Text>
                </Table.Cell>
                <Table.Cell justify="end">
                  <Flex gap="1" justify="end">
                    <Tooltip content={t("ngo_restore_help")}>
                      <Button size="1" variant="soft" onClick={() => this.props.onImportBackUp(id)}>
                        <ResetIcon/> {t("ngo_restore")}
                      </Button>
                    </Tooltip>
                    <Tooltip content={t("ngo_download_file")}>
                      <IconButton size="1" variant="soft" color="gray" aria-label={t("ngo_download_file")} onClick={() => this.props.onExportBackUp(id)}>
                        <DownloadIcon/>
                      </IconButton>
                    </Tooltip>
                    <Tooltip content={t("ngo_delete")}>
                      <IconButton size="1" variant="soft" color="red" aria-label={t("ngo_delete")} onClick={() => this.props.onRemoveBackUp([id])}>
                        <TrashIcon/>
                      </IconButton>
                    </Tooltip>
                  </Flex>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
        {list.length > PAGE && (
          <Flex justify="center" mt="3">
            <Button variant="ghost" onClick={() => this.setState({showAll: !this.state.showAll})}>
              {this.state.showAll ? t("ngo_show_less") : t("ngo_show_all", [String(list.length)])}
            </Button>
          </Flex>
        )}
      </Box>
    );
  }

  render() {
    const {options, onOptionChange: set} = this.props;
    const local = options.backup.local;
    const download = options.backup.download;
    return (
      <>
        <Section title={t("ngo_export_import")} description={t("ngo_export_import_desc")}>
          <Row label={t("ngo_export_label")} help={t("ngo_export_help")}>
            <Button onClick={() => this.props.onExportClick()}><DownloadIcon/> {t("ngo_export")}</Button>
          </Row>
          <Row label={t("ngo_import_label")} help={t("ngo_import_help")}>
            <input ref={this.fileRef} type="file" accept=".json,application/json" hidden onChange={e => this.onFile(e)}/>
            <Button variant="soft" onClick={() => this.fileRef.current.click()}><UploadIcon/> {t("ngo_import")}</Button>
          </Row>
        </Section>

        <Section
          title={t("ngo_local_backups")}
          description={t("ngo_local_backup_desc")}
          action={<Switch size="3" checked={local.enable} onCheckedChange={v => set("backup-local-enable", v)} aria-label={t("ngo_local_backups")}/>}>
          {local.enable && (
            <Row label={t("ngo_backup_every")} help={t("ngo_backup_every_help")}>
              <CommitField type="number" value={local.intervalTime} suffix={t("ngo_hours")} width={140}
                onCommit={v => set("backup-local-intervalTime", v)}/>
            </Row>
          )}
          {local.enable && (
            <Row label={t("ngo_backup_keep")} help={t("ngo_backup_keep_help")}>
              <CommitField type="number" value={local.maxSave} suffix={t("ngo_backups")} width={140}
                onCommit={v => set("backup-local-maxSave", v)}/>
            </Row>
          )}
          {this.renderBackupTable()}
        </Section>

        <Section
          title={t("ngo_file_backups")}
          description={t("ngo_file_backup_desc")}
          action={<Switch size="3" checked={download.enable} onCheckedChange={v => set("backup-download-enable", v)} aria-label={t("ngo_file_backups")}/>}>
          {download.enable && (
            <Row label={t("ngo_file_backup_when")} help={t("ngo_file_backup_when_help")}>
              <Flex gap="4" wrap="wrap">
                {Object.keys(OPTION_CONSTANTS.TIMERS()).map(time => (
                  <Text as="label" size="2" key={time}>
                    <Flex gap="2" align="center">
                      <Checkbox checked={download.time[time]} onCheckedChange={v => set("backup-download-time-" + time, v === true)}/>
                      {t("options_groups_backup_" + time)}
                    </Flex>
                  </Text>
                ))}
              </Flex>
            </Row>
          )}
        </Section>

        <Section
          title={t("bookmarks_title")}
          description={t("ngo_bookmarks_desc")}
          action={<Switch size="3" checked={options.bookmarks.sync} onCheckedChange={v => this.onBookmarksSync(v)} aria-label={t("bookmarks_title")}/>}>
          <Row label={t("ngo_bookmarks_folder")} help={t("ngo_bookmarks_folder_help")}>
            <CommitField value={options.bookmarks.folder} onCommit={v => set("bookmarks-folder", v)} placeholder={t("examples_session")}/>
            <Button variant="soft" onClick={() => this.onBookmarksSaveNow()}><BookmarkIcon/> {t("ngo_save_now")}</Button>
          </Row>
        </Section>

        <Section title={t("ngo_danger_zone")} danger>
          <Row label={t("remove_all_groups")} help={t("options_groups_cleaning_removeall_warning")}>
            <ConfirmButton
              color="red"
              title={t("remove_all_groups")}
              description={t("options_remove_groups_confirm")}
              confirm={t("remove_all_groups")}
              onConfirm={() => this.props.onDeleteAllGroups()}>
              <TrashIcon/> {t("remove_all_groups")}
            </ConfirmButton>
          </Row>
        </Section>
      </>
    );
  }
}

BackupsStandalone.propTypes = {
  options: PropTypes.object.isRequired,
  backupList: PropTypes.object,
  onOptionChange: PropTypes.func.isRequired,
  onImportClick: PropTypes.func,
  onExportClick: PropTypes.func,
  onDeleteAllGroups: PropTypes.func,
  onRemoveBackUp: PropTypes.func,
  onImportBackUp: PropTypes.func,
  onExportBackUp: PropTypes.func,
  onBackUpClick: PropTypes.func,
};

export default ReactRedux.connect(state => ({backupList: state.get("backupList")}))(BackupsStandalone);
