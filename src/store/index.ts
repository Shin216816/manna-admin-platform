import { configureStore } from '@reduxjs/toolkit';
import { api } from './services/api';
import authReducer from './slices/auth/authSlice';
import dashboardReducer from './slices/dashboard/dashboardSlice';
import enhancedChurchesReducer from './slices/churches/enhancedChurchesSlice';

// Create store with direct localStorage management
export const store = configureStore({
  reducer: {
    auth: authReducer,
    dashboard: dashboardReducer,
    enhancedChurches: enhancedChurchesReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [],
      },
    }).concat(api.middleware),
});

// Define types after store creation
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
