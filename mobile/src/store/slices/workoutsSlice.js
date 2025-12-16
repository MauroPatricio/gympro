import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { workoutService } from '../../services/api';

export const fetchWorkouts = createAsyncThunk(
    'workouts/fetchWorkouts',
    async (params, { rejectWithValue }) => {
        try {
            const response = await workoutService.getWorkouts(params);
            return response.data;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

const workoutsSlice = createSlice({
    name: 'workouts',
    initialState: {
        list: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchWorkouts.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchWorkouts.fulfilled, (state, action) => {
                state.loading = false;
                state.list = action.payload;
            })
            .addCase(fetchWorkouts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message;
            });
    },
});

export default workoutsSlice.reducer;
