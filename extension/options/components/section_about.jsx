import React from 'react'
import PropTypes from 'prop-types'
class AboutSection extends React.Component {
  render() {
    return (
      <div
        className={"option-section about " + (this.props.selected==="about"?
          "visible":"invisible")}>
        <h1 className="section-title">
          {browser.i18n.getMessage("options_about")}
        </h1>
        <h2>
          Sync Tab Groups NG (Next Generation) {browser.runtime.getManifest().version}
        </h2>
        <p className="about-tribute">
          <b>{browser.i18n.getMessage("tribute")}</b>{" "}
          <a href="https://github.com/Morikko/sync-tab-groups">Sync Tab Groups</a>
        </p>
        <div className="row-about">
          <div>
            <h3>{browser.i18n.getMessage("options_about_start_title")}</h3>
            <p>{browser.i18n.getMessage("options_about_start")}</p>
          </div>
          <div>
            <h3>{browser.i18n.getMessage("options_about_enjoy_title")}</h3>
            <p>{browser.i18n.getMessage("options_about_enjoy")}</p>
          </div>
          <div>
            <h3>{browser.i18n.getMessage("options_about_contribute_title")}</h3>
            <p>{browser.i18n.getMessage("options_about_contribute")}</p>
          </div>
          <div>
            <h3>{browser.i18n.getMessage("options_about_dev_title")}</h3>
            <p>{browser.i18n.getMessage("options_about_dev")}</p>
          </div>
        </div>
        <div className="row-about-center">
          <a href="https://kmmuntasir.github.io/sync-tab-groups-ng/?theme=classic"
            title="Sync Tab Groups NG website">
            <img src="/share/icons/sync-tab-groups.png" alt="Sync Tab Groups NG website"/>
          </a>
        </div>
        <ul className="about-links">
          <li><a href="https://kmmuntasir.github.io/sync-tab-groups-ng/?theme=classic#guide">Guide</a></li>
          <li><a href="https://github.com/kmmuntasir/sync-tab-groups-ng">Source code (GitHub)</a></li>
          <li><a href="https://github.com/kmmuntasir/sync-tab-groups-ng/issues">Report a bug or suggest a feature</a></li>
          <li><a href="https://github.com/kmmuntasir/sync-tab-groups-ng/blob/master/PRIVACY.md">Privacy policy</a></li>
        </ul>
        <h2>
          Release Notes
        </h2>
        <p>
          See the <a href="https://github.com/kmmuntasir/sync-tab-groups-ng/blob/master/CHANGELOG.md">changelog</a>.
          This version is based on <a href="https://github.com/Morikko/sync-tab-groups">Sync Tab Groups</a> 0.8.2
          by Eric Masseran (Morikko); its release notes are in the original project.
        </p>
      </div>
    );
  }

}

AboutSection.propTypes = {
  selected: PropTypes.string,
}

export default AboutSection