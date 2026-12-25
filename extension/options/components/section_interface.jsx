import React from 'react'
import PropTypes from 'prop-types'

import SubSection from './subsection'
import OptionSelect from '../../share/components/forms/optionselect'
import NiceCheckbox from '../../share/components/forms/nicecheckbox'
import OPTION_CONSTANTS from '../../background/core/OPTION_CONSTANTS'
class InterfaceSection extends React.Component {
  render() {
    return (
      <div className={"option-section " + (this.props.selected==="interface"?
        "visible":"invisible")}>
        <h1 className="section-title">
          {browser.i18n.getMessage("options_interface")}
        </h1>
        <SubSection
          title={browser.i18n.getMessage("options_design")}
          content={
            <div>
              <OptionSelect
                selected= {this.props.options.popup.design}
                label=""
                onValueChange= {this.props.onOptionChange}
                id="popup-design"
                choices= { [
                  {
                    value: OPTION_CONSTANTS.DESIGN_NG,
                    label: browser.i18n.getMessage("design_ng"),
                  },
                  {
                    value: OPTION_CONSTANTS.DESIGN_CLASSIC,
                    label: browser.i18n.getMessage("design_classic"),
                  },
                ]}
              />
            </div>
          }
        />
        <SubSection
          title={browser.i18n.getMessage("options_color_mode")}
          content={
            <div>
              <OptionSelect
                selected= {this.props.options.popup.theme}
                label=""
                onValueChange= {this.props.onOptionChange}
                id="popup-theme"
                choices= { [
                  {
                    value: OPTION_CONSTANTS.THEME_SYSTEM,
                    label: browser.i18n.getMessage("theme_system"),
                  },
                  {
                    value: OPTION_CONSTANTS.THEME_LIGHT,
                    label: browser.i18n.getMessage("theme_light"),
                  },
                  {
                    value: OPTION_CONSTANTS.THEME_DARK,
                    label: browser.i18n.getMessage("theme_dark"),
                  },
                ]}
              />
            </div>
          }
        />
        <SubSection
          title={browser.i18n.getMessage("label_select_sorting_type")}
          content={
            <div>
              <OptionSelect
                selected= {this.props.options.groups.sortingType}
                label=""
                onValueChange= {this.props.onOptionChange}
                id="groups-sortingType"
                choices= { [
                  {
                    value: OPTION_CONSTANTS.SORT_CUSTOM,
                    label: browser.i18n.getMessage("label_sort_custom"),
                  },
                  {
                    value: OPTION_CONSTANTS.SORT_ALPHABETICAL,
                    label: browser.i18n.getMessage("label_sort_alphabetical"),
                  },
                  {
                    value: OPTION_CONSTANTS.SORT_LAST_ACCESSED,
                    label: browser.i18n.getMessage("label_sort_accessed"),
                  },
                  {
                    value: OPTION_CONSTANTS.SORT_OLD_RECENT,
                    label: browser.i18n.getMessage("label_sort_old"),
                  },
                  {
                    value: OPTION_CONSTANTS.SORT_RECENT_OLD,
                    label: browser.i18n.getMessage("label_sort_recent"),
                  },
                ]} />
            </div>
          }
          tooltip={
            <ul>
              <li>{browser.i18n.getMessage("options_interface_sortexplanation_custom")}</li>
              <li>{browser.i18n.getMessage("options_interface_sortexplanation_alphabetical")}</li>
              <li>{browser.i18n.getMessage("options_interface_sortexplanation_last")}</li>
              <li>{browser.i18n.getMessage("options_interface_sortexplanation_old")}</li>
              <li>{browser.i18n.getMessage("options_interface_sortexplanation_recent")}</li>
            </ul>
          }
        />
        <SubSection
          title={browser.i18n.getMessage("options_interface_groups")}
          content={
            <div>
              <NiceCheckbox
                checked= {this.props.options.popup.showTabsNumber}
                label= {browser.i18n.getMessage("show_tabs_number")}
                onCheckChange= {this.props.onOptionChange}
                id="popup-showTabsNumber"
              />
            </div>
          }
        />
        <SubSection
          title={browser.i18n.getMessage("toolbar_menu")}
          content={
            <div>
              <NiceCheckbox
                checked= {this.props.options.popup.showSearchBar}
                label= {browser.i18n.getMessage("show_search_bar")}
                onCheckChange= {this.props.onOptionChange}
                id="popup-showSearchBar"
              />
            </div>
          }
        />
      </div>
    );
  }

}

InterfaceSection.propTypes = {
  options: PropTypes.object.isRequired,
  onOptionChange: PropTypes.func,
  selected: PropTypes.string,
}

export default InterfaceSection