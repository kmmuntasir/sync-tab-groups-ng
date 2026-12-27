import React from 'react'
import * as ReactRedux from 'react-redux'
import classNames from 'classnames'
import {
  Navigation,
  generalNavigationListener,
} from '../../share/components/groups/wrapper/navigation'

import SearchBar from '../../share/components/groups/searchbar'
import GroupList from '../../share/components/groups/grouplist'
import GroupAddButton from '../../share/components/groups/groupaddbutton'
import ActionCreators from '../../share/components/groups/wrapper/actionCreators'

import BulkBar from './bulk-bar'
import {
  toggleTab,
  toggleGroup,
  toFilter,
  summarize,
  countMovable,
} from '../bulkSelection'

import OPTION_CONSTANTS from '../../background/core/OPTION_CONSTANTS'

class ManagePanelStandAlone extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      leftsearchfilter: '',
      rightsearchfilter: '',
      leftForceExpand: false,
      leftForceReduce: false,
      rightForceExpand: false,
      rightForceReduce: false,
      // Bulk selection of each side: undefined when off, else see bulkSelection.js
      leftSelection: undefined,
      rightSelection: undefined,
    };
    this.update = this.update.bind(this);
  }

  update() {
    this.forceUpdate();
  }

  componentDidMount() {
    window.addEventListener("resize", this.update);

    Navigation.setTarget(document.querySelector('.left-list'));

    if (this.props.options.shortcuts.navigation) {
      document.body.addEventListener("keydown", generalNavigationListener);
    }
  }

  componentWillUnmount() {
    window.removeEventListener("resize", this.update);

    if (this.props.options.shortcuts.navigation) {
      document.body.removeEventListener("keydown", generalNavigationListener);
    }
  }

  componentDidUpdate() {
    if (this.state.leftForceExpand) {
      this.setState({
        leftForceExpand: false,
      });
    }
    if (this.state.leftForceReduce) {
      this.setState({
        leftForceReduce: false,
      });
    }
    if (this.state.rightForceExpand) {
      this.setState({
        rightForceExpand: false,
      });
    }
    if (this.state.rightForceReduce) {
      this.setState({
        rightForceReduce: false,
      });
    }
  }


  render() {
    let width = this.props.singleMode ? window.innerWidth - 28 : window.innerWidth / 2 - 28;

    return (
      <ul id="manage-panel">
        <li className="group-lists">
          <div className={classNames({
            "left-list": true,
            "selecting": this.state.leftSelection !== undefined,
            "half": !this.props.singleMode})}>
            <div className="group-action left">
              <i
                className="app-pref fa fa-fw fa-angle-double-down expand-groups"
                title={browser.i18n.getMessage("expand_all_groups")}
                onClick={this.handleLeftForceExpand.bind(this)}
              />
              <i
                className="app-pref fa fa-fw fa-angle-double-up reduce-groups"
                title={browser.i18n.getMessage("reduce_all_groups")}
                onClick={this.handleLeftForceReduce.bind(this)}
              />
              {this.getSelectButton("left")}
              {
                <SearchBar
                  onSearchChange={this.onSearchLeftChange.bind(this)}
                  hotkeysEnable={this.props.options.shortcuts.navigation}/>
              }
            </div>
            {this.getBulkBar("left")}
            <GroupList
              /*** Functions ***/
              onMoveTabToNewGroup= {this.props.onGroupAddDrop}
              onGroupCloseClick= {this.props.onGroupCloseClick}
              onGroupRemoveClick= {this.props.onGroupRemoveClick}
              onGroupTitleChange= {this.props.onGroupTitleChange}
              onOpenInNewWindowClick= {this.props.onOpenInNewWindowClick}
              onCloseTab= {this.props.onCloseTab}
              onOpenTab= {this.props.onOpenTab}
              onGroupDrop= {this.props.onGroupDrop}
              onGroupChangePosition= {this.props.onGroupChangePosition}
              onChangePinState= {this.props.onChangePinState}
              onChangeExpand= {this.props.onChangeExpand}
              {...this.getSelectionProps("left", "right")}
              /*** Data ***/
              groups= {this.props.groups}
              currentWindowId= {this.props.currentWindowId}
              delayedTasks= {this.props.delayedTasks}
              /*** Options ***/
              id="manage-left"
              searchfilter= {this.state.leftsearchfilter}
              allowClickSwitch={false}
              stateless={true}
              width={width}
              hotkeysEnable={this.props.options.shortcuts.navigation}
              showTabsNumber= {this.props.options.popup.showTabsNumber}
              groupDraggable={this.props.options.groups.sortingType === OPTION_CONSTANTS.SORT_CUSTOM}
              draggable={true}
              hoverStyle={true}
              controlsEnable={true}
              /*** actions ***/
              forceExpand={this.state.leftForceExpand}
              forceReduce={this.state.leftForceReduce}
            />
          </div>
          <div className={classNames({
            "right-list": true,
            "selecting": this.state.rightSelection !== undefined,
            "half": true,
            "invisible": this.props.singleMode})} >
            <div className="group-action right">
              {
                <SearchBar
                  onSearchChange={this.onSearchRightChange.bind(this)}
                  hotkeysEnable={this.props.options.shortcuts.navigation} />
              }
              {this.getSelectButton("right")}
              <i
                className="app-pref fa fa-fw fa-angle-double-down"
                title={browser.i18n.getMessage("expand_all_groups")}
                onClick={this.handleRightForceExpand.bind(this)}
              />
              <i
                className="app-pref fa fa-fw fa-angle-double-up"
                title={browser.i18n.getMessage("reduce_all_groups")}
                onClick={this.handleRightForceReduce.bind(this)}
              />
            </div>
            {this.getBulkBar("right")}
            <GroupList
              /*** Functions ***/
              onMoveTabToNewGroup= {this.props.onGroupAddDrop}
              onGroupCloseClick= {this.props.onGroupCloseClick}
              onGroupRemoveClick= {this.props.onGroupRemoveClick}
              onGroupTitleChange= {this.props.onGroupTitleChange}
              onOpenInNewWindowClick= {this.props.onOpenInNewWindowClick}
              onCloseTab= {this.props.onCloseTab}
              onOpenTab= {this.props.onOpenTab}
              onGroupDrop= {this.props.onGroupDrop}
              onGroupChangePosition= {this.props.onGroupChangePosition}
              onChangePinState= {this.props.onChangePinState}
              onChangeExpand= {this.props.onChangeExpand}
              {...this.getSelectionProps("right", "left")}
              /*** Data ***/
              groups= {this.props.groups}
              currentWindowId= {this.props.currentWindowId}
              delayedTasks= {this.props.delayedTasks}
              /*** Options ***/
              id="manage-right"
              searchfilter= {this.state.rightsearchfilter}
              allowClickSwitch={false}
              stateless={true}
              width={width}
              hotkeysEnable={this.props.options.shortcuts.navigation}
              showTabsNumber= {this.props.options.popup.showTabsNumber}
              groupDraggable= {this.props.options.groups.sortingType === OPTION_CONSTANTS.SORT_CUSTOM}
              draggable={true}
              hoverStyle={true}
              controlsEnable={true}
              /*** actions ***/
              forceExpand={this.state.rightForceExpand}
              forceReduce={this.state.rightForceReduce}
            />
          </div>
        </li>
        <li>
          <div className="belowActions">
            <GroupAddButton
              onClick= {this.props.onGroupAddClick}
              onDrop= {this.props.onGroupAddDrop}
              currentlySearching= {false}
              hotkeysEnable={this.props.options.shortcuts.navigation}
            />
          </div>
        </li>
      </ul>
    );
  }

  /*** Bulk selection ***/

  setSelection(side, selection) {
    this.setState({
      [side + "Selection"]: selection,
    });
  }

  getSelectButton(side) {
    const selecting = this.state[side + "Selection"] !== undefined;
    return (
      <i
        className={classNames({
          "app-pref fa fa-fw fa-check-square-o bulk-toggle": true,
          "on": selecting,
        })}
        role="button"
        aria-pressed={selecting}
        title={browser.i18n.getMessage("bulk_select")}
        onClick={()=>this.setSelection(side, selecting ? undefined : new Set())}
      />
    );
  }

  getBulkBar(side) {
    const selection = this.state[side + "Selection"];
    if (selection === undefined) {
      return null;
    }
    const {groupIds, tabs, tabsCount} = summarize(selection, this.props.groups);
    return (
      <BulkBar
        groupsCount={groupIds.length}
        tabsCount={tabsCount}
        canMove={!this.props.singleMode}
        onDelete={()=>{
          this.props.onBulkRemove(groupIds, tabs);
          this.setSelection(side, new Set());
        }}
      />
    );
  }

  // Ticks of this side, and "Move here" for the tabs ticked on the other side
  getSelectionProps(side, otherSide) {
    const {groups, singleMode} = this.props;
    const selection = this.state[side + "Selection"];
    const otherSelection = singleMode ? undefined : this.state[otherSide + "Selection"];
    const findGroup = (groupId) => groups.find(g => g.id === groupId);

    let props = {
      onTabClick: this.props.onTabClick,
      onGroupClick: this.props.onGroupClick,
    };
    if (selection !== undefined) {
      props = {
        liveSelection: true,
        selectionFilter: toFilter(selection, groups),
        onTabClick: (groupId, tabIndex) => this.setSelection(side, toggleTab(selection, findGroup(groupId), tabIndex)),
        onGroupClick: (groupId, _, visibleTabs) => this.setSelection(side, toggleGroup(selection, findGroup(groupId), visibleTabs)),
      };
    }
    if (otherSelection !== undefined && otherSelection.size > 0) {
      props.getMoveHereCount = (group) => countMovable(otherSelection, groups, group);
      props.onMoveHere = (groupId) => {
        this.props.onBulkMoveTabs(summarize(otherSelection, groups).tabs, groupId);
        this.setSelection(otherSide, new Set());
      };
    }
    return props;
  }

  onSearchLeftChange(searchValue) {
    let stateToUpdate = {
      leftsearchfilter: searchValue,
    };
    if (this.state.leftsearchfilter.length && !searchValue.length) {
      stateToUpdate.leftForceReduce = true;
    }
    this.setState(stateToUpdate);
  }

  onSearchRightChange(searchValue) {
    let stateToUpdate = {
      rightsearchfilter: searchValue,
    };
    if (this.state.rightsearchfilter.length && !searchValue.length) {
      stateToUpdate.rightForceReduce = true;
    }
    this.setState(stateToUpdate);
  }

  handleLeftForceExpand(event) {
    event.stopPropagation();
    this.setState({
      leftForceExpand: true,
    });
  }

  handleLeftForceReduce(event) {
    event.stopPropagation();
    this.setState({
      leftForceReduce: true,
    });
  }

  handleRightForceExpand(event) {
    event.stopPropagation();
    this.setState({
      rightForceExpand: true,
    });
  }

  handleRightForceReduce(event) {
    event.stopPropagation();
    this.setState({
      rightForceReduce: true,
    });
  }
}

const ManagePanel = (() => {
  return ReactRedux.connect((state) => {
    return {
      groups: state.get("groups"),
      currentWindowId: state.get("currentWindowId"),
      delayedTasks: state.get("delayedTasks"),
      options: state.get("options"),
    };
  }, ActionCreators)(ManagePanelStandAlone)
})();

export default ManagePanel