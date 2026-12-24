import { createSlice } from '@reduxjs/toolkit';

// ----------------------------------------------------------------------

// initial state
const initialState = {
  themeMode: 'system',
  colorPreset: 'default',
  direction: 'ltr',
  openSidebar: false,
  fontFamily: 'figtree',
  currency: 'INR',
  baseCurrency: 'INR',
  rate: 1,
  cloudName: '',
  uploadPreset: '',
  isInitialized: false
};

// slice
const slice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setThemeMode(state, action) {
      state.themeMode = action.payload;
    },
    toggleSidebar(state) {
      state.openSidebar = !state.openSidebar;
    },
    setDirection(state, action) {
      state.direction = action.payload;
    },
    handleChangeCurrency(state) {
      state.currency = 'INR';
      state.baseCurrency = 'INR';
      state.rate = 1;
    },

    initializeSettings: (state, action) => {
      state.cloudName = action.payload.cloudName;
      state.uploadPreset = action.payload.uploadPreset;
      state.currency = 'INR';
      state.baseCurrency = 'INR';
      state.rate = 1;
      state.isInitialized = true;
    }
  }
});

// Reducer
export default slice.reducer;

// Actions
export const {
  setThemeMode,
  setDirection,
  toggleSidebar,
  handleChangeCurrency,

  initializeSettings
} = slice.actions;

// ----------------------------------------------------------------------
