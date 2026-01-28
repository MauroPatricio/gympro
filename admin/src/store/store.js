import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import membersReducer from './slices/membersSlice';
import gymsReducer from './slices/gymsSlice';
import analyticsReducer from './slices/analyticsSlice';
import workoutsReducer from './slices/workoutsSlice';
import paymentsReducer from './slices/paymentsSlice';
import nutritionReducer from './slices/nutritionSlice';

const store = configureStore({
    reducer: {
        auth: authReducer,
        members: membersReducer,
        gyms: gymsReducer,
        analytics: analyticsReducer,
        workouts: workoutsReducer,
        payments: paymentsReducer,
        nutrition: nutritionReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});

export default store;
