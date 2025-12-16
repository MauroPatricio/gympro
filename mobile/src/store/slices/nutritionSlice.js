import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchNutritionPlans = createAsyncThunk(
    'nutrition/fetchPlans',
    async (params, { rejectWithValue }) => {
        try {
            const response = await api.get('/nutrition', { params });
            return response.data;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

const nutritionSlice = createSlice({
    name: 'nutrition',
    initialState: {
        list: [],
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchNutritionPlans.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchNutritionPlans.fulfilled, (state, action) => {
                state.loading = false;
                state.list = action.payload;
            })
            .addCase(fetchNutritionPlans.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message;
            });
    },
});

export default nutritionSlice.reducer;
