import OptionManager from '../core/optionmanager'
import Ready from "../utils/ready"
import LogManager from '../error/logmanager'
import GroupManager from '../core/groupmanager'
import WindowManager from '../core/windowmanager'

const CommandsEvent = {};

CommandsEvent.initCommandsEventListener = function() {
  // Commands
  browser.commands.onCommand.addListener(Ready.wait(async function(command) {
    try {
      if (!OptionManager.options.shortcuts.allowGlobal) { // disable by user
        return "";
      }
      switch (command) {
      case "switch_next_group":
      case "swtich_next_group":
        WindowManager.selectNextGroup();
        break;
      case "switch_previous_group":
      case "swtich_previous_group":
        WindowManager.selectNextGroup({
          direction: -1,
        });
        break;
      case "create_group_switch":
      case "create_group_swtich":
        WindowManager.selectGroup(GroupManager.addGroup());
        break;
      case "focus_next_group":
        WindowManager.selectNextGroup({
          open: true,
        });
        break;
      case "focus_previous_group":
        WindowManager.selectNextGroup({
          direction: -1,
          open: true,
        });
        break;
      case "remove_group_switch":
      case "remove_group_swtich":
        await WindowManager.removeGroup();
        //WindowManager.selectNextGroup();
        break;
      default:
      }
    } catch (e) {
      LogManager.error(e, {args: arguments});
    }
  }));
};

export default CommandsEvent