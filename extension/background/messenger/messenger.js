import GroupsMessenger from './groups'
import OptionsMessenger from './options'
import SelectorMessenger from './selector'
import SyncMessenger from './sync'

const Messenger = {
  Groups: GroupsMessenger,
  Options: OptionsMessenger,
  Selector: SelectorMessenger,
  Sync: SyncMessenger,
}

export default Messenger