import React from 'react'
import PropTypes from 'prop-types'

import loadableIcon from '../../../background/utils/loadableIcon'

// Icon of a tab. A globe when there is none, or when it does not load.
class TabIcon extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      failedUrl: undefined,
    };
  }

  render() {
    const {className} = this.props;
    const url = loadableIcon(this.props.url);
    if (!url || url === this.state.failedUrl) {
      return <i className={className + " fa fa-globe"}/>;
    }
    return (
      <img
        alt=""
        className={className}
        src={url}
        onError={()=>this.setState({failedUrl: url})}
      />
    );
  }
}

TabIcon.propTypes = {
  url: PropTypes.string,
  className: PropTypes.string,
}

TabIcon.defaultProps = {
  className: "",
}

export default TabIcon
