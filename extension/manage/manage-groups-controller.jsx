import '../share/theme'
import React from 'react'
import {createRoot} from 'react-dom/client'
import * as ReactRedux from 'react-redux'
import groupStore from '../share/components/groups/wrapper/groupStore'
import Utils from '../background/utils/utils'
import GroupActions from '../share/components/groups/wrapper/groupActions'
import ManageWrapper from './components/manage-wrapper'

import '../css/font-awesome.scss'

document.addEventListener("DOMContentLoaded", () => {
  // Set tab title
  document.title = browser.i18n.getMessage("group_manager");
  // Set tab icon
  Utils.setIcon("/share/icons/tabspace-active-64.png");

  createRoot(document.getElementById("content")).render(
    <ReactRedux.Provider store={groupStore}>
      <ManageWrapper
        onGroupAddClick={GroupActions.addGroup}
        onGroupAddDrop={GroupActions.addGroupWithTab}
        onGroupClick={GroupActions.selectGroup}
        onGroupDrop={GroupActions.moveTabToGroup}
        onGroupCloseClick={GroupActions.closeGroup}
        onGroupRemoveClick={GroupActions.removeGroup}
        onGroupTitleChange={GroupActions.renameGroup}
        onTabClick={GroupActions.selectTab}
        onBulkRemove={GroupActions.bulkRemove}
        onBulkMoveTabs={GroupActions.bulkMoveTabs}
        onOpenInNewWindowClick={GroupActions.OpenGroupInNewWindow}
        onChangeWindowSync={GroupActions.onChangeWindowSync}
        onClickPref={GroupActions.openSettings}
        onCloseTab={GroupActions.onCloseTab}
        onOpenTab={GroupActions.onOpenTab}
        onOptionChange={GroupActions.onOptionChange}
        onGroupChangePosition={GroupActions.changeGroupPosition}
        onChangePinState={GroupActions.onChangePinState}
        onChangeExpand={GroupActions.onChangeExpand}
      />
    </ReactRedux.Provider>
  );
});
