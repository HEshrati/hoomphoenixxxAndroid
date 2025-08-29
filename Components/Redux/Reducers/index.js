import {combineReducers} from 'redux';
import ProfileReducer from './ProfileReducer';
import UserSettingsReducer from './UserSettingsReducer';
import DeviceReducer from './DeviceReducer';
import ZoneReducer from './ZoneReducer';
import ActionGroupReducer from './ActionGroupReducer';
import EncryptedStorage from 'react-native-encrypted-storage';

// export default combineReducers({
//   ProfileReducer,
//   UserSettingsReducer,
//   ZoneReducer,
//   ActionGroupReducer,
//   DeviceReducer,
// });
const appReducer = combineReducers({
  ProfileReducer,
  UserSettingsReducer,
  ZoneReducer,
  ActionGroupReducer,
  DeviceReducer,
});
const rootReducer = (state, action) => {
  if (action.type === 'userLogOut') {
    EncryptedStorage.removeItem('persist:root');
    return appReducer(undefined, action);
  }

  return appReducer(state, action);
};
export default rootReducer;
