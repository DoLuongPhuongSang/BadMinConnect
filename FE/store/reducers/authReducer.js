import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  token: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    changeToken: (state, action) => {
      state.token = action.payload;
    },
  },
});

export const { changeToken } = authSlice.actions;
export default authSlice.reducer;
