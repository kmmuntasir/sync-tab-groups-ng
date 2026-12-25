import React from 'react'
import PropTypes from 'prop-types'
import {Button, SegmentedControl, Switch} from '@radix-ui/themes'
import {DownloadIcon, ReloadIcon} from '@radix-ui/react-icons'
import Utils from '../../../background/utils/utils'
import {Section, Row, ConfirmButton, t} from '../parts'

// Segmented control for a boolean option
function Choice({value, onChange, yes, no}) {
  return (
    <SegmentedControl.Root value={value ? "yes" : "no"} onValueChange={v => onChange(v === "yes")}>
      <SegmentedControl.Item value="yes">{yes}</SegmentedControl.Item>
      <SegmentedControl.Item value="no">{no}</SegmentedControl.Item>
    </SegmentedControl.Root>
  );
}

Choice.propTypes = {
  value: PropTypes.bool,
  onChange: PropTypes.func,
  yes: PropTypes.string,
  no: PropTypes.string,
};

export default class General extends React.Component {
  constructor(props) {
    super(props);
    this.state = {lazyTabs: 0};
  }

  componentDidMount() {
    this.countLazyTabs();
  }

  async countLazyTabs() {
    const tabs = await browser.tabs.query({});
    this.setState({lazyTabs: tabs.filter(tab => tab.url.includes(Utils.LAZY_PAGE_URL)).length});
  }

  render() {
    const {options, onOptionChange: set} = this.props;
    return (
      <>
        <Section title={t("ngo_windows")} description={t("ngo_windows_desc")}>
          <Row label={t("ngo_new_windows")} help={t("ngo_new_windows_help")}>
            <Choice value={options.groups.syncNewWindow} onChange={v => set("groups-syncNewWindow", v)}
              yes={t("ngo_save_as_group")} no={t("ngo_leave_alone")}/>
          </Row>
          <Row label={t("ngo_private_windows")} help={t("ngo_private_windows_help")}>
            <Choice value={options.privateWindow.sync} onChange={v => set("privateWindow-sync", v)}
              yes={t("ngo_private_group")} no={t("ngo_leave_alone")}/>
          </Row>
          <Row label={t("ngo_pinned_tabs")} help={t("ngo_pinned_tabs_help")}>
            <Choice value={!options.pinnedTab.sync} onChange={v => set("pinnedTab-sync", !v)}
              yes={t("ngo_pinned_out")} no={t("ngo_pinned_in")}/>
          </Row>
        </Section>

        <Section title={t("ngo_tabs")} description={t("ngo_tabs_desc")}>
          <Row label={t("ngo_tabs_opening")} help={t("ngo_tabs_opening_help")}>
            <Choice value={options.groups.discardedOpen} onChange={v => set("groups-discardedOpen", v)}
              yes={t("ngo_tabs_on_demand")} no={t("ngo_tabs_all")}/>
          </Row>
          <Row label={t("ngo_lazy_tabs")} help={t("ngo_lazy_tabs_help", [String(this.state.lazyTabs)])}>
            <ConfirmButton
              title={t("ngo_lazy_tabs")}
              description={t("options_behaviors_tabsopening_confirm_reload")}
              confirm={t("ngo_load_now")}
              onConfirm={() => this.props.onUndiscardLazyTabs()}
              disabled={this.state.lazyTabs === 0}>
              <ReloadIcon/> {t("ngo_load_now")}
            </ConfirmButton>
          </Row>
          <Row label={t("ngo_remove_empty")} help={t("ngo_remove_empty_help")}>
            <Switch checked={options.groups.removeEmptyGroup} onCheckedChange={v => set("groups-removeEmptyGroup", v)}/>
          </Row>
        </Section>

        <Section title={t("ngo_troubleshooting")}>
          <Row label={t("setting_enable_error_log")} help={t("ngo_error_log_help")}>
            <Switch checked={options.log.enable} onCheckedChange={v => set("log-enable", v)}/>
            <Button variant="soft" disabled={!options.log.enable} onClick={() => this.props.downloadErrorLog()}>
              <DownloadIcon/> {t("ngo_download_log")}
            </Button>
          </Row>
        </Section>
      </>
    );
  }
}

General.propTypes = {
  options: PropTypes.object.isRequired,
  onOptionChange: PropTypes.func.isRequired,
  onUndiscardLazyTabs: PropTypes.func,
  downloadErrorLog: PropTypes.func,
};
