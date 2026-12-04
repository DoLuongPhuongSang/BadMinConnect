import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./reducers/authReducer";
import uiReducer from "./reducers/uiReducer";

export const rootStoreReduxToolkit = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
  },
});


export type RootState = ReturnType<
  typeof rootStoreReduxToolkit.getState
>;
export type AppDispatch = typeof rootStoreReduxToolkit.dispatch;