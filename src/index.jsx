import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from 'react-redux';
import {configureStore} from '@reduxjs/toolkit';
import {persistStore, persistReducer, PERSIST} from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import { PersistGate } from 'redux-persist/integration/react';

import App from './components/App';
import rootReducer from './reducers';

const root = ReactDOM.createRoot(document.getElementById("root"));

const persistConfig = {key: 'root', storage}
const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore(
  {reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {ignoredActions: [PERSIST]},
      }),
  }
);  
const persistor = persistStore(store);

root.render (
  <Provider store={store}>
    <PersistGate persistor={persistor}>
      <App />
    </PersistGate>
  </Provider>
);

