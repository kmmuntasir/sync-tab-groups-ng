import React from 'react'
import PropTypes from 'prop-types'
import {Box, Button, Flex, Kbd, Switch, Table, Tabs, Text} from '@radix-ui/themes'
import {Pencil1Icon} from '@radix-ui/react-icons'
import {Section, Row, t} from '../parts'

// Keys of the Next Generation menu (popup/ng/NgPopup.jsx)
const NG_KEYS = [
  ["Up / Down", "ngo_key_move"],
  ["Enter", "ngo_key_open"],
  ["Ctrl + Enter", "ngo_key_open_window"],
  ["Right / Left", "ngo_key_expand"],
  ["F2", "ngo_key_rename"],
  ["Esc", "ngo_key_escape"],
];

// Keys of the classic menu and the Groups Manager (share/.../navigation.js)
const CLASSIC_KEYS = {
  ngo_keys_general: [["Down", "general_down"], ["Up", "general_up"], ["Insert", "general_insert"], ["Escape", "general_escape"], ["Home", "general_home"], ["End", "general_end"], ["Page up", "general_pageup"], ["Page down", "general_pagedown"], ["Shift + Page up", "general_shift_pageup"], ["Shift + Page down", "general_shift_pagedown"], ["Ctrl + F", "general_ctrl_f"]],
  ngo_keys_popup: [["Ctrl + M", "popup_ctrl_m"], ["Ctrl + P", "popup_ctrl_p"], ["Ctrl + O", "popup_ctrl_o"], ["Ctrl + L", "popup_ctrl_l"]],
  ngo_keys_group: [["Space", "group_space"], ["Enter", "group_enter"], ["Shift + Enter", "group_shift_enter"], ["Delete", "group_delete"], ["Shift + Delete", "group_shift_delete"], ["Backspace", "group_backspace"], ["Ctrl + E", "group_ctrl_e"], ["Shift + Up", "group_shift_up"], ["Shift + Down", "group_shift_down"]],
  ngo_keys_tab: [["Enter", "tab_enter"], ["Shift + Enter", "tab_shift_enter"], ["Space", "tab_space"], ["Delete", "tab_delete"], ["Ctrl + Enter", "tab_ctrl_enter"], ["Shift + P", "tab_shift_p"], ["Shift + Up", "tab_shift_up"], ["Shift + Down", "tab_shift_down"]],
  ngo_keys_search: [["Shift + Backspace", "searchbar_shift_backspace"], ["Shift + Backspace", "addbutton_shift_backspace"], ["Enter", "addbutton_enter"]],
};

function Keys({keys}) {
  return (
    <Flex gap="1" wrap="wrap">
      {keys.split(/\s*([+/])\s*/).map((k, i) => (k === "+" || k === "/")
        ? <Text key={i} size="1" color="gray">{k}</Text>
        : <Kbd key={i}>{k}</Kbd>)}
    </Flex>
  );
}

Keys.propTypes = {keys: PropTypes.string};

function KeyTable({rows}) {
  return (
    <Table.Root variant="surface" size="2">
      <Table.Body>
        {rows.map(([keys, label], i) => (
          <Table.Row key={i}>
            <Table.Cell width="220px"><Keys keys={keys}/></Table.Cell>
            <Table.Cell>{label}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}

KeyTable.propTypes = {rows: PropTypes.array};

export default class Shortcuts extends React.Component {
  constructor(props) {
    super(props);
    this.state = {commands: []};
  }

  componentDidMount() {
    browser.commands.getAll().then(commands => this.setState({commands}));
  }

  render() {
    const {options, onOptionChange: set} = this.props;
    return (
      <>
        <Section
          title={t("ngo_browser_shortcuts")}
          description={t("ngo_browser_shortcuts_desc")}
          action={
            <Button variant="soft" onClick={() => browser.commands.openShortcutSettings ? browser.commands.openShortcutSettings() : browser.tabs.create({url: "chrome://extensions/shortcuts"})}>
              <Pencil1Icon/> {t("ngo_change_shortcuts")}
            </Button>
          }>
          <Box py="3">
            <Table.Root variant="surface" size="2">
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeaderCell>{t("ngo_action")}</Table.ColumnHeaderCell>
                  <Table.ColumnHeaderCell width="220px">{t("ngo_shortcut")}</Table.ColumnHeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {this.state.commands.map(c => (
                  <Table.Row key={c.name}>
                    <Table.Cell>{t("command_description_" + c.name) || c.description}</Table.Cell>
                    <Table.Cell>
                      {c.shortcut ? <Keys keys={c.shortcut.replace(/\+/g, " + ")}/> : <Text color="gray" size="2">{t("ngo_not_set")}</Text>}
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </Box>
          <Row label={t("allow_global_shortcuts")} help={t("ngo_global_help")}>
            <Switch checked={options.shortcuts.allowGlobal} onCheckedChange={v => set("shortcuts-allowGlobal", v)}/>
          </Row>
        </Section>

        <Section title={t("ngo_menu_keys")} description={t("ngo_menu_keys_desc")}>
          <Box py="3">
            <Tabs.Root defaultValue="ng">
              <Tabs.List>
                <Tabs.Trigger value="ng">{t("design_ng")}</Tabs.Trigger>
                <Tabs.Trigger value="classic">{t("ngo_classic_and_manager")}</Tabs.Trigger>
              </Tabs.List>
              <Box pt="3">
                <Tabs.Content value="ng">
                  <KeyTable rows={NG_KEYS.map(([k, key]) => [k, t(key)])}/>
                </Tabs.Content>
                <Tabs.Content value="classic">
                  <Flex direction="column" gap="4">
                    <Row label={t("options_shortcuts_navigation_allow")}>
                      <Switch checked={options.shortcuts.navigation} onCheckedChange={v => set("shortcuts-navigation", v)}/>
                    </Row>
                    {Object.entries(CLASSIC_KEYS).map(([title, rows]) => (
                      <Box key={title}>
                        <Text as="p" size="2" weight="bold" mb="2">{t(title)}</Text>
                        <KeyTable rows={rows.map(([k, name]) => [k, t("command_description_" + name)])}/>
                      </Box>
                    ))}
                  </Flex>
                </Tabs.Content>
              </Box>
            </Tabs.Root>
          </Box>
        </Section>
      </>
    );
  }
}

Shortcuts.propTypes = {
  options: PropTypes.object.isRequired,
  onOptionChange: PropTypes.func.isRequired,
};
