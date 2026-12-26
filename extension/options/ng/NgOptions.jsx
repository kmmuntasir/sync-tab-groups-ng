// "Next Generation" options app, built with Radix Themes
import React from 'react'
import PropTypes from 'prop-types'
import * as ReactRedux from 'react-redux'
import {Box, Flex, Heading, Text, Theme, ScrollArea} from '@radix-ui/themes'
import {MixerHorizontalIcon, ColorWheelIcon, KeyboardIcon, ArchiveIcon, UpdateIcon, InfoCircledIcon, ReaderIcon, ExternalLinkIcon} from '@radix-ui/react-icons'
import OPTION_CONSTANTS from '../../background/core/OPTION_CONSTANTS'
import {t} from './parts'
import General from './pages/General'
import Appearance from './pages/Appearance'
import Shortcuts from './pages/Shortcuts'
import Backups from './pages/Backups'
import Sync from './pages/Sync'
import About from './pages/About'

// Hashes are the same as in the classic page, so old links keep working
const PAGES = [
  {id: "settings", icon: MixerHorizontalIcon, title: "ngo_page_general", desc: "ngo_page_general_desc", Page: General},
  {id: "interface", icon: ColorWheelIcon, title: "ngo_page_appearance", desc: "ngo_page_appearance_desc", Page: Appearance},
  {id: "shortcuts", icon: KeyboardIcon, title: "shortcuts", desc: "ngo_page_shortcuts_desc", Page: Shortcuts},
  {id: "groups", icon: ArchiveIcon, title: "ngo_page_backups", desc: "ngo_page_backups_desc", Page: Backups},
  {id: "sync", icon: UpdateIcon, title: "options_sync", desc: "ngo_page_sync_desc", Page: Sync},
  {id: "about", icon: InfoCircledIcon, title: "options_about", desc: null, Page: About},
];

const dark = window.matchMedia("(prefers-color-scheme: dark)");

class NgOptionsStandalone extends React.Component {
  constructor(props) {
    super(props);
    this.state = {page: this.readHash(), systemDark: dark.matches};
    this.onHash = () => this.setState({page: this.readHash()});
    this.onDark = e => this.setState({systemDark: e.matches});
  }

  readHash() {
    const id = location.hash.slice(1);
    return PAGES.some(p => p.id === id) ? id : "settings";
  }

  componentDidMount() {
    window.addEventListener("hashchange", this.onHash);
    dark.addEventListener("change", this.onDark);
  }

  componentWillUnmount() {
    window.removeEventListener("hashchange", this.onHash);
    dark.removeEventListener("change", this.onDark);
  }

  appearance() {
    const theme = this.props.options.popup.theme;
    if (theme === OPTION_CONSTANTS.THEME_DARK) return "dark";
    if (theme === OPTION_CONSTANTS.THEME_LIGHT) return "light";
    return this.state.systemDark ? "dark" : "light";
  }

  render() {
    const page = PAGES.find(p => p.id === this.state.page);
    const {Page} = page;
    return (
      <Theme appearance={this.appearance()} accentColor="blue" grayColor="slate" radius="large" panelBackground="solid">
        <Flex className="ngo-app">
          <Box asChild className="ngo-sidebar">
            <nav aria-label={t("ngo_settings_nav")}>
              <Flex align="center" gap="3" px="3" pb="5">
                <img src="/share/icons/ng-64.png" alt="" width="32" height="32"/>
                <Flex direction="column">
                  <Text size="3" weight="bold">Sync Tab Groups NG</Text>
                  <Text size="1" color="gray">{t("contextmenu_preferences")}</Text>
                </Flex>
              </Flex>
              <Flex direction="column" gap="1">
                {PAGES.map(({id, icon: Icon, title}) => (
                  <a key={id} href={"#" + id} className={"ngo-nav" + (id === page.id ? " ngo-nav-active" : "")}
                    aria-current={id === page.id ? "page" : undefined}>
                    <Icon/> {t(title)}
                  </a>
                ))}
                <a className="ngo-nav" href="https://kmmuntasir.github.io/sync-tab-groups-ng/?theme=ng#guide" target="_blank" rel="noreferrer">
                  <ReaderIcon/> {t("options_guide")} <ExternalLinkIcon className="ngo-nav-ext"/>
                </a>
              </Flex>
              <Text size="1" color="gray" className="ngo-version">{t("ngo_version", [browser.runtime.getManifest().version])}</Text>
            </nav>
          </Box>
          <ScrollArea className="ngo-main" scrollbars="vertical">
            <Box className="ngo-content" px={{initial: "4", md: "8"}} py="7">
              <Box mb="6">
                <Heading as="h1" size="8">{t(page.title)}</Heading>
                {page.desc && <Text as="p" size="3" color="gray" mt="2">{t(page.desc)}</Text>}
              </Box>
              <Flex direction="column" gap="5">
                <Page {...this.props}/>
              </Flex>
            </Box>
          </ScrollArea>
        </Flex>
      </Theme>
    );
  }
}

NgOptionsStandalone.propTypes = {
  options: PropTypes.object.isRequired,
};

export default ReactRedux.connect(state => ({options: state.get("options")}))(NgOptionsStandalone);
