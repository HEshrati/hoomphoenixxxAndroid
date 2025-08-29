import {createStore} from 'redux';
import rootReducer from './Reducers/index';
import {persistStore, persistReducer} from 'redux-persist';
// import AsyncStorage from '@react-native-async-storage/async-storage';
import EncryptedStorage from 'react-native-encrypted-storage';
import initSubscriber from 'redux-subscriber';

const persistConfig = {
  key: 'root',
  storage: EncryptedStorage,
};
const persistedReducer = persistReducer(persistConfig, rootReducer);

export default () => {
  let store = createStore(persistedReducer);
  let persistor = persistStore(store);
  const subscribe = initSubscriber(store);
  return {store, persistor, subscribe};
};
// const store = createStore(reducers);

// export default store;
