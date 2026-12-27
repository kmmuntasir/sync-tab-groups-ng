import React from 'react'
import PropTypes from 'prop-types'

// What is ticked on one side of the Groups Manager, and the delete button
class BulkBar extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      confirming: false,
    };
    this.handleDelete = this.handleDelete.bind(this);
  }

  // The confirmation is for the selection it was asked for
  componentDidUpdate(prevProps) {
    if (this.state.confirming
      && (prevProps.groupsCount !== this.props.groupsCount
        || prevProps.tabsCount !== this.props.tabsCount)) {
      this.setState({confirming: false});
    }
  }

  render() {
    const counts = [String(this.props.groupsCount), String(this.props.tabsCount)];
    const isEmpty = this.props.groupsCount + this.props.tabsCount === 0;
    const confirming = this.state.confirming && !isEmpty;

    let text;
    if (isEmpty) {
      text = browser.i18n.getMessage("bulk_none");
    } else if (confirming) {
      text = browser.i18n.getMessage("bulk_delete_confirm", counts);
    } else {
      text = browser.i18n.getMessage("bulk_count", counts);
      if (this.props.canMove && this.props.tabsCount > 0) {
        text += ". " + browser.i18n.getMessage("bulk_move_hint");
      }
    }

    return (
      <div className="bulk-bar">
        <span className="bulk-text" title={text} role="status">{text}</span>
        {confirming && (
          <button type="button" className="bulk-cancel"
            onClick={()=>this.setState({confirming: false})}>
            {browser.i18n.getMessage("ng_cancel")}
          </button>
        )}
        <button
          type="button"
          className={"bulk-delete" + (confirming ? " confirming" : "")}
          title={browser.i18n.getMessage("bulk_delete_help")}
          disabled={isEmpty}
          onClick={this.handleDelete}
        >
          {browser.i18n.getMessage("ngo_delete")}
        </button>
      </div>
    );
  }

  handleDelete() {
    if (this.state.confirming) {
      this.props.onDelete();
    }
    this.setState({confirming: !this.state.confirming});
  }
}

BulkBar.propTypes = {
  groupsCount: PropTypes.number.isRequired,
  tabsCount: PropTypes.number.isRequired,
  canMove: PropTypes.bool,
  onDelete: PropTypes.func.isRequired,
}

export default BulkBar
