import React from 'react';
import {Provider} from 'react-redux';
import returnStoreAndPersistor from './Components/Redux/Store';
const {store, persistor} = returnStoreAndPersistor();
import {PersistGate} from 'redux-persist/integration/react';
import AppNavigations from './Components/Navigations/AppNavigations';
import {initialize} from 'react-native-clarity';

const App = () => {
  initialize('iei68gbbtr');
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppNavigations />
      </PersistGate>
    </Provider>
  );
};

export default App;
