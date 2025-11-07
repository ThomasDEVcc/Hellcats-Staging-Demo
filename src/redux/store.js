import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./slices/cartSlice";
import storage from 'redux-persist/lib/storage';
import { persistReducer, persistStore } from 'redux-persist';
import thunk from 'redux-thunk';

const persistConfig = {
  key: 'hellcats_cart',
  storage,
}

const persistedReducer = persistReducer(persistConfig, cartReducer)

export const store = configureStore({
  reducer: persistedReducer,
  devTools: process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT !== 'production',
  middleware: [thunk]
})

export const persistor = persistStore(store)