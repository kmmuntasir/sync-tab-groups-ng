// Building blocks of the "Next Generation" options pages (Radix Themes)
import React from 'react'
import PropTypes from 'prop-types'
import {AlertDialog, Box, Button, Card, Flex, Heading, Separator, Text, TextField} from '@radix-ui/themes'

export const t = (key, subs) => browser.i18n.getMessage(key, subs);

// A titled card holding setting rows
export function Section({title, description, action, children, danger}) {
  return (
    <Card size="3" className={danger ? "ngo-danger" : undefined}>
      <Flex justify="between" align="start" gap="4" mb="2">
        <Box>
          <Heading as="h2" size="4" color={danger ? "red" : undefined}>{title}</Heading>
          {description && <Text as="p" size="2" color="gray" mt="1">{description}</Text>}
        </Box>
        {action}
      </Flex>
      <Flex direction="column">
        {React.Children.toArray(children).filter(Boolean).map((child, i) => (
          <React.Fragment key={i}>
            {i > 0 && <Separator size="4" />}
            {child}
          </React.Fragment>
        ))}
      </Flex>
    </Card>
  );
}

Section.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  action: PropTypes.node,
  children: PropTypes.node,
  danger: PropTypes.bool,
};

// One setting: label and short help on the left, control on the right
export function Row({label, help, children, htmlFor}) {
  return (
    <Flex className="ngo-row" justify="between" align="center" gap="5" py="4" wrap="wrap">
      <Box className="ngo-row-text">
        <Text as="label" htmlFor={htmlFor} size="3" weight="medium">{label}</Text>
        {help && <Text as="p" size="2" color="gray" mt="1">{help}</Text>}
      </Box>
      <Flex className="ngo-row-control" gap="2" align="center" wrap="wrap" justify="end">
        {children}
      </Flex>
    </Flex>
  );
}

Row.propTypes = {
  label: PropTypes.string.isRequired,
  help: PropTypes.string,
  children: PropTypes.node,
  htmlFor: PropTypes.string,
};

// Text field saved on blur or Enter, not on each key
export class CommitField extends React.Component {
  constructor(props) {
    super(props);
    this.state = {value: String(props.value)};
  }

  componentDidUpdate(prevProps) {
    if (prevProps.value !== this.props.value && String(this.props.value) !== this.state.value) {
      this.setState({value: String(this.props.value)});
    }
  }

  commit() {
    if (this.state.value !== String(this.props.value)) this.props.onCommit(this.state.value);
  }

  render() {
    const {id, type, placeholder, suffix, width, disabled} = this.props;
    return (
      <TextField.Root
        id={id}
        type={type || "text"}
        value={this.state.value}
        placeholder={placeholder}
        disabled={disabled}
        style={{width: width || 220}}
        onChange={e => this.setState({value: e.target.value})}
        onBlur={() => this.commit()}
        onKeyDown={e => e.key === "Enter" && e.target.blur()}>
        {suffix && <TextField.Slot side="right"><Text size="2" color="gray">{suffix}</Text></TextField.Slot>}
      </TextField.Root>
    );
  }
}

CommitField.propTypes = {
  id: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onCommit: PropTypes.func.isRequired,
  type: PropTypes.string,
  placeholder: PropTypes.string,
  suffix: PropTypes.string,
  width: PropTypes.number,
  disabled: PropTypes.bool,
};

// Button that asks for confirmation in a dialog first
export function ConfirmButton({title, description, confirm, onConfirm, color, variant, children, disabled, size}) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger>
        <Button color={color} variant={variant || "soft"} disabled={disabled} size={size}>{children}</Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content maxWidth="440px">
        <AlertDialog.Title>{title}</AlertDialog.Title>
        <AlertDialog.Description size="2">{description}</AlertDialog.Description>
        <Flex gap="3" mt="4" justify="end">
          <AlertDialog.Cancel>
            <Button variant="soft" color="gray">{t("ng_cancel")}</Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action>
            <Button color={color} onClick={onConfirm}>{confirm}</Button>
          </AlertDialog.Action>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}

ConfirmButton.propTypes = {
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  confirm: PropTypes.string.isRequired,
  onConfirm: PropTypes.func.isRequired,
  color: PropTypes.string,
  variant: PropTypes.string,
  children: PropTypes.node,
  disabled: PropTypes.bool,
  size: PropTypes.string,
};

// "2 hours ago"
export function timeAgo(date) {
  const rtf = new Intl.RelativeTimeFormat(browser.i18n.getUILanguage(), {numeric: "auto"});
  const s = (date - Date.now()) / 1000;
  for (const [unit, n] of [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(s) >= n) return rtf.format(Math.round(s / n), unit);
  }
  return rtf.format(Math.round(s), "second");
}
