import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { analyticsService } from '../../services/api';

export const fetchDashboardAnalytics = createAsyncThunk(
    'analytics/fetchDashboard',
    async (_, { rejectWithValue }) => {
        try {
            const response = await analyticsService.getDashboard();
            return response.data;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

const analyticsSlice = createSlice({
    name: 'analytics',
    initialState: {
        dashboard: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchDashboardAnalytics.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchDashboardAnalytics.fulfilled, (state, action) => {
                state.loading = false;
                state.dashboard = action.payload;
            })
            .addCase(fetchDashboardAnalytics.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to fetch analytics';
            });
    },
});

export default analyticsSlice.reducer;
