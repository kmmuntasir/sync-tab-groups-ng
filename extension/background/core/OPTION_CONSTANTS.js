import Utils from '../utils/utils'

const OPTION_CONSTANTS = {};

OPTION_CONSTANTS.SORT_OLD_RECENT = 0;
OPTION_CONSTANTS.SORT_RECENT_OLD = 1;
OPTION_CONSTANTS.SORT_ALPHABETICAL = 2;
OPTION_CONSTANTS.SORT_LAST_ACCESSED = 3;
OPTION_CONSTANTS.SORT_CUSTOM = 4;
OPTION_CONSTANTS.THEME_SYSTEM = 0;
OPTION_CONSTANTS.THEME_LIGHT = 1;
OPTION_CONSTANTS.THEME_DARK = 2;
OPTION_CONSTANTS.DESIGN_CLASSIC = 0;
OPTION_CONSTANTS.DESIGN_NG = 1;
// Next Generation popup max height (px); Chrome caps popups at 600
OPTION_CONSTANTS.POPUP_HEIGHT_MIN = 300;
OPTION_CONSTANTS.POPUP_HEIGHT_MAX = 590;
OPTION_CONSTANTS.SYNC_CHROME = 0;
// 1 was Google Drive (removed): keep the other values stable
OPTION_CONSTANTS.SYNC_BOOKMARKS = 2;
OPTION_CONSTANTS.SYNC_FOLDER = 3;
OPTION_CONSTANTS.TIMERS = function() {
  return {
    t_5mins: 5*60*1000,
    t_1h: 60*60*1000,
    t_4h: 4*60*60*1000,
    t_1d: 24*60*60*1000,
    t_1w: 7*24*60*60*1000,
  }
}

OPTION_CONSTANTS.TEMPLATE = function() {
  return {
    version: 0.1,
    privateWindow: {
      sync: false,
      removeOnClose: true,
    },
    pinnedTab: {
      sync: false,
    },
    bookmarks: {
      sync: false,
      folder: "Default",
    },
    groups: {
      syncNewWindow: true,
      removeEmptyGroup: false,
      sortingType: OPTION_CONSTANTS.SORT_ALPHABETICAL,
      discardedOpen: true,
      color: true, // a random color for each new group
    },
    popup: {
      maximized: false,
      theme: OPTION_CONSTANTS.THEME_SYSTEM,
      design: OPTION_CONSTANTS.DESIGN_CLASSIC,
      showTabsNumber: true,
      showSearchBar: true,
      height: OPTION_CONSTANTS.POPUP_HEIGHT_MAX,
    },
    shortcuts: {
      allowGlobal: false,
      navigation: true,
    },
    backup: {
      download: {
        enable: false,
        time: Utils.setObjectPropertiesWith(OPTION_CONSTANTS.TIMERS(), true),
      },
      local: {
        enable: true,
        intervalTime: 1,
        maxSave: 48,
      },
    },
    sync: {
      enable: false,
      backend: OPTION_CONSTANTS.SYNC_CHROME,
      device: "", // set at the first start
      profile: "", // the device name by default
    },
    log: {
      enable: true,
    },
  };
};

export default OPTION_CONSTANTS