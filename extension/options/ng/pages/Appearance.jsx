import React from 'react'
import PropTypes from 'prop-types'
import {Box, Flex, RadioCards, SegmentedControl, Select, Slider, Switch, Text} from '@radix-ui/themes'
import OPTION_CONSTANTS from '../../../background/core/OPTION_CONSTANTS'
import {Section, Row, t} from '../parts'

const SORTS = [
  [OPTION_CONSTANTS.SORT_ALPHABETICAL, "ng_sort_alphabetical"],
  [OPTION_CONSTANTS.SORT_LAST_ACCESSED, "ng_sort_recent"],
  [OPTION_CONSTANTS.SORT_CUSTOM, "ng_sort_custom"],
  [OPTION_CONSTANTS.SORT_RECENT_OLD, "ng_sort_newest"],
  [OPTION_CONSTANTS.SORT_OLD_RECENT, "ng_sort_oldest"],
];

// Small drawing of each theme's menu
function Preview({classic}) {
  return (
    <Box className={"ngo-preview " + (classic ? "ngo-preview-classic" : "ngo-preview-ng")} aria-hidden="true">
      <span/><span/><span/><span/>
    </Box>
  );
}

Preview.propTypes = {classic: PropTypes.bool};

// Slider shows the value while dragging and saves on release
function PopupHeight({value, onCommit}) {
  const [v, setV] = React.useState(value);
  React.useEffect(() => setV(value), [value]);
  return (
    <Flex align="center" gap="3" style={{width: 220}}>
      <Slider min={OPTION_CONSTANTS.POPUP_HEIGHT_MIN} max={OPTION_CONSTANTS.POPUP_HEIGHT_MAX} step={10}
        value={[v]} onValueChange={([x]) => setV(x)} onValueCommit={([x]) => onCommit(x)}
        aria-label={t("ngo_popup_height")}/>
      <Text size="2" color="gray" style={{minWidth: 48, textAlign: "right"}}>{v} px</Text>
    </Flex>
  );
}

PopupHeight.propTypes = {value: PropTypes.number, onCommit: PropTypes.func};

export default function Appearance({options, onOptionChange: set}) {
  return (
    <>
      <Section title={t("options_design")} description={t("ngo_theme_desc")}>
        <Box py="4">
          <RadioCards.Root
            columns={{initial: "1", sm: "2"}}
            value={String(options.popup.design)}
            onValueChange={v => set("popup-design", Number(v))}>
            <RadioCards.Item value={String(OPTION_CONSTANTS.DESIGN_NG)}>
              <Flex direction="column" gap="2" width="100%">
                <Preview/>
                <Text weight="bold">{t("design_ng")}</Text>
                <Text size="2" color="gray">{t("ngo_design_ng_desc")}</Text>
              </Flex>
            </RadioCards.Item>
            <RadioCards.Item value={String(OPTION_CONSTANTS.DESIGN_CLASSIC)}>
              <Flex direction="column" gap="2" width="100%">
                <Preview classic/>
                <Text weight="bold">{t("design_classic")}</Text>
                <Text size="2" color="gray">{t("ngo_design_classic_desc")}</Text>
              </Flex>
            </RadioCards.Item>
          </RadioCards.Root>
        </Box>
        <Row label={t("ngo_color_mode")} help={t("ngo_color_mode_help")}>
          <SegmentedControl.Root value={String(options.popup.theme)} onValueChange={v => set("popup-theme", Number(v))}>
            <SegmentedControl.Item value={String(OPTION_CONSTANTS.THEME_SYSTEM)}>{t("ngo_system")}</SegmentedControl.Item>
            <SegmentedControl.Item value={String(OPTION_CONSTANTS.THEME_LIGHT)}>{t("theme_light")}</SegmentedControl.Item>
            <SegmentedControl.Item value={String(OPTION_CONSTANTS.THEME_DARK)}>{t("theme_dark")}</SegmentedControl.Item>
          </SegmentedControl.Root>
        </Row>
      </Section>

      <Section title={t("ngo_menu")} description={t("ngo_menu_desc")}>
        <Row label={t("ngo_sort")} help={t("ngo_sort_help")}>
          <Select.Root value={String(options.groups.sortingType)} onValueChange={v => set("groups-sortingType", Number(v))}>
            <Select.Trigger style={{minWidth: 200}}/>
            <Select.Content>
              {SORTS.map(([v, key]) => <Select.Item key={v} value={String(v)}>{t(key)}</Select.Item>)}
            </Select.Content>
          </Select.Root>
        </Row>
        <Row label={t("ngo_group_colors")} help={t("ngo_group_colors_help")}>
          <Switch checked={options.groups.color} onCheckedChange={v => set("groups-color", v)}/>
        </Row>
        <Row label={t("ngo_show_tab_count")} help={t("ngo_show_tab_count_help")}>
          <Switch checked={options.popup.showTabsNumber} onCheckedChange={v => set("popup-showTabsNumber", v)}/>
        </Row>
        <Row label={t("ngo_show_search")} help={t("ngo_show_search_help")}>
          <Switch checked={options.popup.showSearchBar} onCheckedChange={v => set("popup-showSearchBar", v)}/>
        </Row>
        {options.popup.design === OPTION_CONSTANTS.DESIGN_NG && (
          <Row label={t("ngo_popup_height")} help={t("ngo_popup_height_help")}>
            <PopupHeight value={options.popup.height} onCommit={v => set("popup-height", v)}/>
          </Row>
        )}
      </Section>
    </>
  );
}

Appearance.propTypes = {
  options: PropTypes.object.isRequired,
  onOptionChange: PropTypes.func.isRequired,
};
