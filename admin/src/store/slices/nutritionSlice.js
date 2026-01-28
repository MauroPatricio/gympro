import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const nutritionService = {
    getAll: (params) => api.get('/nutrition', { params }),
    getById: (id) => api.get(`/nutrition/${id}`),
    create: (data) => api.post('/nutrition', data),
    update: (id, data) => api.put(`/nutrition/${id}`, data),
    delete: (id) => api.delete(`/nutrition/${id}`),
};

export const fetchNutritionPlans = createAsyncThunk(
    'nutrition/fetchPlans',
    async (params, { rejectWithValue }) => {
        try {
            const response = await nutritionService.getAll(params);
            return response;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

export const createNutritionPlan = createAsyncThunk(
    'nutrition/createPlan',
    async (data, { rejectWithValue }) => {
        try {
            const response = await nutritionService.create(data);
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
        pagination: {
            page: 1,
            limit: 20,
            total: 0,
            pages: 1
        }
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchNutritionPlans.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchNutritionPlans.fulfilled, (state, action) => {
                state.loading = false;
                state.list = action.payload.data;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchNutritionPlans.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message;
            })
            .addCase(createNutritionPlan.fulfilled, (state, action) => {
                state.list.unshift(action.payload);
            });
    },
});

export default nutritionSlice.reducer;
