import '../share/theme'
import {createRoot} from 'react-dom/client'
import React from 'react'
import * as ReactRedux from 'react-redux'

import PopupMenu from './components/popupmenu'
import NgPopup from './ng/NgPopup'
import ActionCreators from '../share/components/groups/wrapper/actionCreators'
import OPTION_CONSTANTS from '../background/core/OPTION_CONSTANTS'
import GroupActions from '../share/components/groups/wrapper/groupActions'
import store from '../share/components/groups/wrapper/groupStore'

import '../css/font-awesome.scss'

// Theme chosen in the options; cached by share/theme.js so the first paint is right
const template = OPTION_CONSTANTS.TEMPLATE();
template.popup.design = Number(localStorage.getItem("design")) || OPTION_CONSTANTS.DESIGN_CLASSIC;
store.dispatch(ActionCreators.setOptions(template));

const Popup = ReactRedux.connect(state => ({
  classic: state.get("options").popup.design === OPTION_CONSTANTS.DESIGN_CLASSIC,
}))(({classic, dispatch, ...props}) => React.createElement(classic ? PopupMenu : NgPopup, props));

document.addEventListener("DOMContentLoaded", () => {
  createRoot(document.getElementById("content")).render(
    React.createElement(
      ReactRedux.Provider, {
        store: store,
      },
      React.createElement(Popup, {
        onGroupAddClick: GroupActions.addGroup,
        onGroupAddDrop: GroupActions.addGroupWithTab,
        onGroupClick: GroupActions.selectGroup,
        onGroupDrop: GroupActions.moveTabToGroup,
        onGroupCloseClick: GroupActions.closeGroup,
        onGroupRemoveClick: GroupActions.removeGroup,
        onGroupTitleChange: GroupActions.renameGroup,
        onTabClick: GroupActions.selectTab,
        onOpenInNewWindowClick: GroupActions.OpenGroupInNewWindow,
        onChangeWindowSync: GroupActions.onChangeWindowSync,
        onClickPref: GroupActions.openSettings,
        onCloseTab: GroupActions.onCloseTab,
        onOpenTab: GroupActions.onOpenTab,
        onOptionChange: GroupActions.onOptionChange,
        onGroupChangePosition: GroupActions.changeGroupPosition,
        onChangePinState: GroupActions.onChangePinState,
        onChangeExpand: GroupActions.onChangeExpand,
        onSetColor: GroupActions.setGroupColor,
      })
    ));
});