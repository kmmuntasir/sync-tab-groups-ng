import '../share/theme'
import React from 'react'
import {createRoot} from 'react-dom/client'
import * as ReactRedux from 'react-redux'
import optionsStore from './optionsStore'
import Utils from '../background/utils/utils'
import OptionsActionCreators from './optionsActionCreators'
import Options from './components/options'
import NgOptions from './ng/NgOptions'
import OPTION_CONSTANTS from '../background/core/OPTION_CONSTANTS'
import '@radix-ui/themes/styles.css'
import './ng/ng-options.css'

import '../css/font-awesome.scss'

const Actions = {
  askOptions: function() {
    Utils.sendMessage("Option:Ask", {});
  },

  askBackupList: function() {
    Utils.sendMessage("BackupList:Ask", {});
  },

  onOptionChange: function(name, value) {
    Utils.sendMessage("Option:Change", {
      optionName: name,
      optionValue: value,
    });
  },

  onBackUpAsk: function(name, value) {
    Utils.sendMessage("Option:BackUp", {});
  },

  onImportAsk: function({
    content,
    filename,
  }) {
    Utils.sendMessage("Option:Import", {
      content_file: content,
      filename,
    });
  },

  onExportAsk: function() {
    Utils.sendMessage("Option:Export", {});
  },

  onDeleteAllGroups: function() {
    Utils.sendMessage("Option:DeleteAllGroups", {});
  },

  onReloadGroups: function() {
    Utils.sendMessage("Option:ReloadGroups", {});
  },

  onOpenGuide: function() {
    Utils.sendMessage("Option:OpenGuide", {});
  },

  onUndiscardLazyTabs: function() {
    Utils.sendMessage("Option:UndiscardLazyTabs", {});
  },


  onRemoveBackUp: function(id) {
    Utils.sendMessage("Option:RemoveBackUp", {
      id: id,
    });
  },

  onImportBackUp: function(id) {
    Utils.sendMessage("Option:ImportBackUp", {
      id: id,
    });
  },

  onExportBackUp: function(id) {
    Utils.sendMessage("Option:ExportBackUp", {
      id: id,
    });
  },

  onDownloadErrorLog: function() {
    Utils.sendMessage("LogManager:Download", {});
  },
};

// Theme chosen in the options; cached by share/theme.js so the first paint is right
const template = OPTION_CONSTANTS.TEMPLATE();
template.popup.design = Number(localStorage.getItem("design")) || OPTION_CONSTANTS.DESIGN_CLASSIC;
template.popup.theme = Number(localStorage.getItem("theme")) || OPTION_CONSTANTS.THEME_SYSTEM;
optionsStore.dispatch(OptionsActionCreators.setOptions(template));

const Root = ReactRedux.connect(state => ({
  classic: state.get("options").popup.design === OPTION_CONSTANTS.DESIGN_CLASSIC,
}))(({classic, dispatch, ...props}) => {
  // The classic stylesheet has global rules: only for the classic page
  const css = document.getElementById("classic-css");
  if (css) css.disabled = !classic;
  return React.createElement(classic ? Options : NgOptions, props);
});

document.addEventListener("DOMContentLoaded", () => {
  document.title = "Preferences";
  createRoot(document.getElementById("content")).render(
    React.createElement(
      ReactRedux.Provider, {
        store: optionsStore,
      },
      React.createElement(Root, {
        onOptionChange: Actions.onOptionChange,
        onBackUpClick: Actions.onBackUpAsk,
        onImportClick: Actions.onImportAsk,
        onExportClick: Actions.onExportAsk,
        onDeleteAllGroups: Actions.onDeleteAllGroups,
        onReloadGroups: Actions.onReloadGroups,
        onOpenGuide: Actions.onOpenGuide,
        onUndiscardLazyTabs: Actions.onUndiscardLazyTabs,
        onRemoveBackUp: Actions.onRemoveBackUp,
        onImportBackUp: Actions.onImportBackUp,
        onExportBackUp: Actions.onExportBackUp,
        downloadErrorLog: Actions.onDownloadErrorLog,
      })
    ));
});

let optionMessenger = function(message) {
  switch (message.task) {
  case "Option:Changed":
    optionsStore.dispatch(OptionsActionCreators.setOptions(message.params.options));
    break;
  case "BackupList:Changed":
    optionsStore.dispatch(OptionsActionCreators.setBackupList(message.params.backupList));
    break;
  }
}

browser.runtime.onMessage.addListener(optionMessenger);

/*
 * Access to the groups and show them
 */
function init() {
  Actions.askOptions();
  Actions.askBackupList();
}

init();
