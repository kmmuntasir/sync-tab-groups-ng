import React from 'react'
import PropTypes from 'prop-types'
import {ALL_GROUP_COLORS} from './avatar'

const css = color => `var(--gc-${color}, var(--gc-grey))`;

const t = key => browser.i18n.getMessage(key);
// Size of the swatch menu (2 rows of 8, see .ng-color-menu)
const MENU_W = 206;
const MENU_H = 62;
const GAP = 8;
// The group row reacts to clicks and drags: keep them inside the picker
const stop = e => e.stopPropagation();

/**
 * Group color: a dot, and a row of swatches to change it.
 * Hidden by CSS outside the Next Generation theme and when colors are off (share/ng/ng.css).
 */
class ColorDot extends React.Component {
  constructor(props) {
    super(props);
    this.state = {open: false};
    this.close = () => this.setState({open: false});
  }

  componentWillUnmount() {
    window.removeEventListener("scroll", this.close, true);
  }

  // Fixed position: not cut by the scrolling list or the card; opens above when no room below
  toggle(button) {
    if (this.state.open) return this.close();
    const r = button.getBoundingClientRect();
    const up = r.bottom + GAP + MENU_H > window.innerHeight - 4 && r.top - GAP - MENU_H >= 4;
    const left = Math.max(4, Math.min(r.left - 8, window.innerWidth - MENU_W - 4));
    this.setState({open: true,
      up,
      pos: {left,
        top: up ? r.top - GAP - MENU_H : r.bottom + GAP}});
    // The menu would stay behind if the list scrolls
    window.addEventListener("scroll", this.close, {capture: true,
      once: true});
  }

  pick(color) {
    this.setState({open: false});
    if (color !== this.props.color) this.props.onPick(color);
  }

  render() {
    const {color} = this.props;
    const {open} = this.state;
    return (
      <span className="ng-color" onClick={stop} onMouseUp={stop} onMouseDown={stop}
        onKeyDown={e => {
          stop(e);
          if (e.key === "Escape") this.setState({open: false});
        }}
        onMouseLeave={() => this.setState({open: false})}>
        <button type="button" className={"ng-color-dot" + (color ? "" : " ng-color-none")}
          style={color ? {background: css(color)} : undefined}
          title={t("ng_group_color")} aria-label={t("ng_group_color")} aria-expanded={open}
          onClick={e => this.toggle(e.currentTarget)}/>
        {open && (
          <span className={"ng-color-menu" + (this.state.up ? " ng-color-up" : "")} role="menu" style={this.state.pos}>
            {ALL_GROUP_COLORS.map(c => (
              <button key={c} type="button" role="menuitemradio" aria-checked={c === color} aria-label={c}
                className="ng-color-swatch" style={{background: css(c)}}
                onClick={() => this.pick(c)}/>
            ))}
          </span>
        )}
      </span>
    );
  }
}

ColorDot.propTypes = {
  color: PropTypes.string,
  onPick: PropTypes.func.isRequired,
}

export default ColorDot
