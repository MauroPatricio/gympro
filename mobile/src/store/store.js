import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import workoutsReducer from './slices/workoutsSlice';
import paymentsReducer from './slices/paymentsSlice';
import nutritionReducer from './slices/nutritionSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        workouts: workoutsReducer,
        payments: paymentsReducer,
        nutrition: nutritionReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});
