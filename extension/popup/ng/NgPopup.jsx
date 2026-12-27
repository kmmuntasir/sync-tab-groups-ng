// "Next Generation" theme popup: a quiet list like the original (search,
// groups, footer), one-click switch, actions on hover, Undo for close/delete,
// keyboard driven.
import React from 'react'
import * as ReactRedux from 'react-redux'
import PropTypes from 'prop-types'
import classNames from 'classnames'

import Utils from '../../background/utils/utils'
import OPTION_CONSTANTS from '../../background/core/OPTION_CONSTANTS'
import TASKMANAGER_CONSTANTS from '../../background/utils/TASKMANAGER_CONSTANTS'
import getGroupIndexSortedByPosition from '../../background/core/getGroupIndexSortedByPosition'
import ActionCreators from '../../share/components/groups/wrapper/actionCreators'
import {NATIVE_COLORS} from '../../share/ng/avatar'
import ColorDot from '../../share/ng/ColorDot'
import {getFolderHandle} from '../../share/folderHandle'

const t = (key, subs) => browser.i18n.getMessage(key, subs);
const {POPUP_HEIGHT_MIN: MIN_HEIGHT, POPUP_HEIGHT_MAX: MAX_HEIGHT} = OPTION_CONSTANTS;
const {ASK, CANCEL, FORCE, CLOSE_REFERENCE, REMOVE_REFERENCE} = TASKMANAGER_CONSTANTS;

function favicon(tab) {
  const url = tab.favIconUrl;
  return url && !Utils.isPrivilegedURL(url) ? url : "";
}

function closePopup() {
  // Let the message leave before the page dies
  setTimeout(() => window.close(), 50);
}

class NgPopupStandalone extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      search: "",
      cursor: 0,
      editing: null, // group id, "new" or "window"
      editText: "",
      dropTarget: null,
      pending: {}, // groupId: CLOSE_REFERENCE or REMOVE_REFERENCE
      kbd: false, // the cursor is shown once the keyboard is used
    };
    this.searchRef = React.createRef();
    this.listRef = React.createRef();
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onResizeStart = this.onResizeStart.bind(this);
  }

  componentDidMount() {
    document.addEventListener("keydown", this.onKeyDown);
    if (this.searchRef.current) this.searchRef.current.focus();
    this.checkFolder();
  }

  // Folder sync: Chrome may ask to allow the folder again after a restart
  async checkFolder() {
    const {enable, backend} = this.props.options.sync;
    if (!enable || backend !== OPTION_CONSTANTS.SYNC_FOLDER) return this.setState({folderPrompt: false});
    const handle = await getFolderHandle();
    const prompt = Boolean(handle) && await handle.queryPermission({mode: "readwrite"}) === "prompt";
    this.setState({folderPrompt: prompt});
  }

  async allowFolder() {
    try {
      const handle = await getFolderHandle();
      if (await handle.requestPermission({mode: "readwrite"}) !== "granted") return;
      this.setState({folderPrompt: false});
      Utils.sendMessage("Sync:Now", {});
    } catch (e) {
      // No prompt from the menu: the Sync page has the same button
      Utils.openUrlOncePerWindow(browser.runtime.getURL("/options/option-page.html#sync")).then(closePopup);
    }
  }

  componentWillUnmount() {
    document.removeEventListener("keydown", this.onKeyDown);
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.options.sync !== this.props.options.sync) this.checkFolder();
    // Only when the keyboard moves the cursor: other updates keep the scroll
    if (prevState.cursor === this.state.cursor) return;
    const el = this.listRef.current && this.listRef.current.querySelector(".ng-cursor");
    if (el && el.scrollIntoView) el.scrollIntoView({block: "nearest"});
  }

  // Pending close/remove (delayed, can be undone). The background does not
  // tell the UI when a task starts: keep it here too
  pending(groupId) {
    if (this.state.pending[groupId]) return this.state.pending[groupId];
    const tasks = this.props.delayedTasks || {};
    for (const ref of [REMOVE_REFERENCE, CLOSE_REFERENCE]) {
      if (tasks[ref] && tasks[ref].delayedTasks && tasks[ref].delayedTasks[groupId] !== undefined) return ref;
    }
    return null;
  }

  // Groups in display order, filtered by the search, with the tabs to show
  rows() {
    const {groups} = this.props;
    const q = this.state.search.trim();
    const rows = [];
    for (const index of getGroupIndexSortedByPosition(groups)) {
      const g = groups[index];
      if (!g) continue;
      let tabs = g.tabs.map((tab, i) => ({tab, i}));
      let expanded = g.expand;
      if (q) {
        const titleHit = Utils.search(Utils.getGroupTitle(g), q);
        const tabHits = tabs.filter(({tab}) => Utils.search(tab.title + " " + tab.url, q));
        if (!titleHit && tabHits.length === 0) continue;
        if (tabHits.length > 0) {
          tabs = tabHits;
          expanded = true;
        }
      }
      rows.push({type: "group", g, expanded, count: g.tabs.length});
      if (expanded) tabs.forEach(({tab, i}) => rows.push({type: "tab", g, tab, i}));
    }
    return rows;
  }

  render() {
    const {groups, currentWindowId, options} = this.props;
    const rows = this.rows();
    const cursor = Math.min(this.state.cursor, rows.length - 1);
    const current = groups.find(g => g.windowId === currentWindowId);

    return (
      <div className={classNames("ng-popup", {"ng-kbd": this.state.kbd || this.state.search})}
        style={{maxHeight: this.state.height || options.popup.height}}>
        {options.popup.showSearchBar && this.renderSearch()}
        {!current && this.renderUnsaved()}
        {this.state.folderPrompt && (
          <div className="ng-unsaved ng-folder-prompt">
            <i className="fa fa-folder-open" aria-hidden="true"/>
            <span>{t("ng_folder_prompt")}</span>
            <button className="ng-link" onClick={() => this.allowFolder()}>{t("ng_allow")}</button>
          </div>
        )}
        <div className="ng-list" ref={this.listRef} role="listbox">
          {rows.length === 0 && this.renderEmpty()}
          {rows.map((row, n) => row.type === "group"
            ? this.renderGroup(row, n === cursor)
            : this.renderTab(row, n === cursor))}
          {this.state.editing === "new" && this.renderEditor("ng_new_group_placeholder")}
        </div>
        {this.renderFooter()}
        <div className="ng-resize" title={t("ng_resize")} onPointerDown={this.onResizeStart}/>
      </div>
    );
  }

  // Drag the bottom edge to set the max height; saved on release
  onResizeStart(e) {
    e.preventDefault();
    const grip = e.currentTarget;
    const startY = e.clientY;
    const startH = grip.parentNode.getBoundingClientRect().height;
    const height = y => Math.round(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, startH + y - startY)));
    const move = ev => this.setState({height: height(ev.clientY)});
    const up = ev => {
      grip.removeEventListener("pointermove", move);
      grip.removeEventListener("pointerup", up);
      this.props.onOptionChange("popup-height", height(ev.clientY));
    };
    grip.setPointerCapture(e.pointerId);
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", up);
  }

  renderSearch() {
    return (
      <div className="ng-search">
        <i className="fa fa-search" aria-hidden="true"/>
        <input
          ref={this.searchRef}
          type="search"
          placeholder={t("ng_search_placeholder")}
          aria-label={t("ng_search_placeholder")}
          value={this.state.search}
          onChange={e => this.setState({search: e.target.value, cursor: 0})}
        />
        {this.state.search && (
          <button className="ng-icon" title={t("ng_clear")}
            onClick={() => this.setState({search: ""}, () => this.searchRef.current.focus())}>
            <i className="fa fa-times-circle"/>
          </button>
        )}
      </div>
    );
  }

  // Only when the window is not a group yet: one quiet line
  renderUnsaved() {
    if (this.state.editing === "window") {
      return <div className="ng-unsaved">{this.renderEditor("ng_window_name_placeholder")}</div>;
    }
    return (
      <div className="ng-unsaved">
        <span>{t("ng_window_unsaved")}</span>
        <button className="ng-link" onClick={() => this.startEdit("window", "")}>{t("ng_save_window")}</button>
      </div>
    );
  }

  renderEmpty() {
    if (this.state.search) {
      return <div className="ng-empty">{t("ng_no_result", [this.state.search])}</div>;
    }
    return (
      <div className="ng-empty">
        <i className="fa fa-clone"/>
        <strong>{t("ng_empty_title")}</strong>
        <span>{t("ng_empty_hint")}</span>
      </div>
    );
  }

  renderGroup(row, isCursor) {
    const {g, expanded, count} = row;
    const isHere = g.windowId === this.props.currentWindowId;
    const isOpen = g.windowId !== browser.windows.WINDOW_ID_NONE;
    const pending = this.pending(g.id);
    const custom = this.props.options.groups.sortingType === OPTION_CONSTANTS.SORT_CUSTOM;

    if (this.state.editing === g.id) return <div key={"g" + g.id}>{this.renderEditor("ng_group_name_placeholder")}</div>;

    if (pending) {
      return (
        <div key={"g" + g.id} className="ng-row ng-group ng-pending">
          <span className="ng-pending-text">
            {t(pending === REMOVE_REFERENCE ? "ng_deleting" : "ng_closing", [Utils.getGroupTitle(g)])}
          </span>
          <button className="ng-btn" onClick={() => this.cancelPending(g.id)}>{t("ng_undo")}</button>
          <button className="ng-icon" title={t("ng_now")}
            onClick={() => this.runPending(pending, FORCE, g.id)}>
            <i className="fa fa-check"/>
          </button>
        </div>
      );
    }

    return (
      <div key={"g" + g.id}
        role="option"
        aria-selected={isCursor}
        className={classNames("ng-row ng-group", {
          "ng-cursor": isCursor,
          "ng-here": isHere,
          "ng-open": isOpen && !isHere,
          "ng-drop": this.state.dropTarget === g.id,
          "ng-incognito": g.incognito,
        })}
        draggable={custom}
        onDragStart={e => {
          e.dataTransfer.setData("stg/group", String(g.id));
        }}
        onDragOver={e => this.onDragOver(e, g.id)}
        onDragLeave={() => this.setState({dropTarget: null})}
        onDrop={e => this.onDrop(e, g)}
        onClick={e => this.openGroup(g, e.ctrlKey || e.metaKey || e.button === 1)}
        onAuxClick={e => e.button === 1 && this.openGroup(g, true)}
        title={isHere ? t("ng_this_window") : t("ng_switch_hint")}>
        {g.incognito && <i className="fa fa-user-secret ng-muted" aria-hidden="true"/>}
        <ColorDot color={g.color} onPick={color => this.props.onSetColor(g.id, color)}/>
        <span className="ng-title">{Utils.getGroupTitle(g)}</span>
        <span className="ng-actions" onClick={e => e.stopPropagation()}>
          {!isHere && (
            <button className="ng-icon" title={t("ng_new_window")}
              onClick={() => {
                this.props.onOpenInNewWindowClick(g.id);
                closePopup();
              }}>
              <i className="fa fa-window-restore"/>
            </button>
          )}
          <button className="ng-icon" title={t("ng_rename")} onClick={() => this.startEdit(g.id, g.title)}>
            <i className="fa fa-pencil"/>
          </button>
          {isHere && (
            <button className="ng-icon" title={t("ng_unlink_window")}
              onClick={() => this.props.onChangeWindowSync(this.props.currentWindowId, false)}>
              <i className="fa fa-chain-broken"/>
            </button>
          )}
          {isOpen && !isHere && (
            <button className="ng-icon" title={t("ng_close_group")} onClick={() => this.runPending(CLOSE_REFERENCE, ASK, g.id)}>
              <i className="fa fa-times"/>
            </button>
          )}
          <button className="ng-icon ng-danger" title={t("ng_delete_group")} onClick={() => this.runPending(REMOVE_REFERENCE, ASK, g.id)}>
            <i className="fa fa-trash-o"/>
          </button>
        </span>
        {this.props.options.popup.showTabsNumber && <span className="ng-count">{count}</span>}
        <button className="ng-chevron" aria-label={t(expanded ? "ng_collapse" : "ng_expand")}
          onClick={e => {
            e.stopPropagation();
            this.props.onChangeExpand([g.id], !g.expand);
          }}>
          <i className={"fa fa-angle-" + (expanded ? "up" : "down")}/>
        </button>
      </div>
    );
  }

  renderTab({g, tab, i}, isCursor) {
    const native = tab.tabGroup;
    return (
      <div key={"t" + g.id + "-" + i}
        role="option"
        aria-selected={isCursor}
        className={classNames("ng-row ng-tab", {"ng-cursor": isCursor, "ng-active-tab": tab.active})}
        draggable={true}
        onDragStart={e => e.dataTransfer.setData("stg/tab", JSON.stringify([g.id, i]))}
        onClick={e => this.openTab(g, i, e.ctrlKey || e.metaKey)}
        title={tab.title + "\n" + Utils.extractTabUrl(tab.url)}>
        {native && <span className="ng-native" style={{background: NATIVE_COLORS[native.color]}} title={native.title}/>}
        <span className="ng-favicon">
          {favicon(tab) ? <img src={favicon(tab)} alt=""/> : <i className="fa fa-globe"/>}
        </span>
        <span className="ng-title">{tab.title}</span>
        {tab.pinned && <i className="fa fa-thumb-tack ng-pinned" title={t("ng_pinned")}/>}
        <span className="ng-actions" onClick={e => e.stopPropagation()}>
          <button className="ng-icon" title={t(tab.pinned ? "ng_unpin" : "ng_pin")}
            onClick={() => this.props.onChangePinState(g.id, i)}>
            <i className="fa fa-thumb-tack"/>
          </button>
          <button className="ng-icon" title={t("ng_close_tab")}
            onClick={() => this.props.onCloseTab(tab.id, g.id, i)}>
            <i className="fa fa-times"/>
          </button>
        </span>
      </div>
    );
  }

  renderEditor(placeholderKey) {
    return (
      <form className="ng-editor" onSubmit={e => {
        e.preventDefault();
        this.commitEdit();
      }}>
        <input
          autoFocus
          value={this.state.editText}
          placeholder={t(placeholderKey)}
          aria-label={t(placeholderKey)}
          onChange={e => this.setState({editText: e.target.value})}
          onKeyDown={e => {
            if (e.key === "Escape") {
              e.stopPropagation();
              e.preventDefault();
              this.stopEdit();
            }
          }}
        />
        <button type="submit" className="ng-btn ng-btn-primary">{t("ng_save")}</button>
        <button type="button" className="ng-icon" title={t("ng_cancel")} onClick={() => this.stopEdit()}>
          <i className="fa fa-times"/>
        </button>
      </form>
    );
  }

  renderFooter() {
    const anyExpanded = this.props.groups.some(g => g.expand);
    return (
      <div className="ng-footer">
        <button
          className={classNames("ng-btn ng-new", {"ng-drop": this.state.dropTarget === "new"})}
          onClick={() => this.startEdit("new", "")}
          onDragOver={e => this.onDragOver(e, "new", true)}
          onDragLeave={() => this.setState({dropTarget: null})}
          onDrop={(e) => {
            const data = e.dataTransfer.getData("stg/tab");
            this.setState({dropTarget: null});
            if (!data) return;
            const [groupId, index] = JSON.parse(data);
            this.props.onGroupAddDrop("", groupId, index);
          }}
          title={t("ng_new_group_hint")}>
          <i className="fa fa-plus"/> {t("ng_new_group")}
        </button>
        <span className="ng-spacer"/>
        <button className="ng-icon" title={t(anyExpanded ? "reduce_all_groups" : "expand_all_groups")}
          onClick={() => this.props.onChangeExpand(this.props.groups.map(g => g.id), !anyExpanded)}>
          <i className={"fa fa-" + (anyExpanded ? "compress" : "expand")}/>
        </button>
        <button className="ng-icon" title={t("open_manager")}
          onClick={() => Utils.openUrlOncePerWindow(browser.runtime.getURL("/manage/manage-groups.html")).then(closePopup)}>
          <i className="fa fa-th-list"/>
        </button>
        <button className="ng-icon" title={t("contextmenu_preferences")}
          onClick={() => {
            this.props.onClickPref();
            closePopup();
          }}>
          <i className="fa fa-cog"/>
        </button>
      </div>
    );
  }

  onDragOver(e, target, tabsOnly = false) {
    const types = Array.from(e.dataTransfer.types);
    if (types.includes("stg/tab") || (!tabsOnly && types.includes("stg/group"))) {
      e.preventDefault();
      if (this.state.dropTarget !== target) this.setState({dropTarget: target});
    }
  }

  onDrop(e, g) {
    e.preventDefault();
    this.setState({dropTarget: null});
    const tab = e.dataTransfer.getData("stg/tab");
    const group = e.dataTransfer.getData("stg/group");
    if (tab) {
      const [groupId, index] = JSON.parse(tab);
      if (groupId !== g.id) this.props.onGroupDrop(groupId, index, g.id);
    } else if (group && Number(group) !== g.id) {
      this.props.onGroupChangePosition(Number(group), g.position);
    }
  }

  openGroup(g, newWindow) {
    if (newWindow) {
      this.props.onOpenInNewWindowClick(g.id);
    } else if (g.windowId === this.props.currentWindowId) {
      this.props.onChangeExpand([g.id], !g.expand);
      return;
    } else {
      this.props.onGroupClick(g.id);
    }
    closePopup();
  }

  openTab(g, index, newWindow) {
    this.props.onTabClick(g.id, index, newWindow);
    closePopup();
  }

  // Close/remove are delayed by the background (10 s) unless forced
  runPending(ref, taskRef, groupId) {
    (ref === REMOVE_REFERENCE ? this.props.onGroupRemoveClick : this.props.onGroupCloseClick)(taskRef, groupId);
    this.setPending(groupId, taskRef === ASK ? ref : null);
    if (taskRef === ASK) setTimeout(() => this.setPending(groupId, null), 10500);
  }

  setPending(groupId, ref) {
    this.setState(state => ({pending: {...state.pending, [groupId]: ref}}));
  }

  cancelPending(groupId) {
    this.props.onGroupCloseClick(CANCEL, groupId);
    this.props.onGroupRemoveClick(CANCEL, groupId);
    this.setPending(groupId, null);
  }

  startEdit(target, text) {
    this.setState({editing: target, editText: text || ""});
  }

  stopEdit() {
    this.setState({editing: null, editText: ""}, () => {
      if (this.searchRef.current) this.searchRef.current.focus();
    });
  }

  commitEdit() {
    const {editing, editText} = this.state;
    const title = editText.trim();
    if (editing === "new") {
      this.props.onGroupAddClick(title);
    } else if (editing === "window") {
      this.props.onChangeWindowSync(this.props.currentWindowId, true, title);
    } else if (editing !== null) {
      this.props.onGroupTitleChange(editing, title);
    }
    this.stopEdit();
  }

  onKeyDown(e) {
    if (this.state.editing !== null) return;
    const rows = this.rows();
    const cursor = Math.min(this.state.cursor, rows.length - 1);
    const row = rows[cursor];
    switch (e.key) {
    case "ArrowDown":
    case "ArrowUp": {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      // The first press only shows the cursor
      this.setState({kbd: true, cursor: this.state.kbd ? Math.max(0, Math.min(rows.length - 1, cursor + step)) : cursor});
      break;
    }
    case "Enter":
      if (!row) return;
      e.preventDefault();
      if (row.type === "group") this.openGroup(row.g, e.ctrlKey || e.metaKey);
      else this.openTab(row.g, row.i, e.ctrlKey || e.metaKey);
      break;
    case "ArrowRight":
    case "ArrowLeft": {
      // Keep the caret keys for the search text
      if (!row || (e.target.tagName === "INPUT" && this.state.search)) return;
      e.preventDefault();
      this.setState({kbd: true});
      const expand = e.key === "ArrowRight";
      if (row.type === "group" && row.g.expand !== expand) this.props.onChangeExpand([row.g.id], expand);
      if (row.type === "tab" && !expand) {
        this.props.onChangeExpand([row.g.id], false);
        this.setState({cursor: rows.findIndex(r => r.type === "group" && r.g.id === row.g.id)});
      }
      break;
    }
    case "F2":
      if (row && row.type === "group") {
        e.preventDefault();
        this.startEdit(row.g.id, row.g.title);
      }
      break;
    case "Escape":
      if (this.state.search) {
        e.preventDefault();
        this.setState({search: "", cursor: 0});
      }
      break;
    }
  }
}

NgPopupStandalone.propTypes = {
  groups: PropTypes.array.isRequired,
  currentWindowId: PropTypes.number,
  delayedTasks: PropTypes.object,
  options: PropTypes.object.isRequired,
  onGroupAddClick: PropTypes.func,
  onGroupAddDrop: PropTypes.func,
  onGroupClick: PropTypes.func,
  onGroupDrop: PropTypes.func,
  onGroupCloseClick: PropTypes.func,
  onGroupRemoveClick: PropTypes.func,
  onGroupTitleChange: PropTypes.func,
  onTabClick: PropTypes.func,
  onOpenInNewWindowClick: PropTypes.func,
  onChangeWindowSync: PropTypes.func,
  onClickPref: PropTypes.func,
  onCloseTab: PropTypes.func,
  onOptionChange: PropTypes.func,
  onGroupChangePosition: PropTypes.func,
  onChangePinState: PropTypes.func,
  onChangeExpand: PropTypes.func,
  onSetColor: PropTypes.func,
};

const NgPopup = ReactRedux.connect((state) => ({
  groups: state.get("groups"),
  currentWindowId: state.get("currentWindowId"),
  delayedTasks: state.get("delayedTasks"),
  options: state.get("options"),
}), ActionCreators)(NgPopupStandalone);

export default NgPopup
