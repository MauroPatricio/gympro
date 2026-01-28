import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Services (inline for simplicity or move to api.js)
const workoutService = {
    getAll: (params) => api.get('/workouts', { params }),
    getById: (id) => api.get(`/workouts/${id}`),
    create: (data) => api.post('/workouts', data),
    update: (id, data) => api.put(`/workouts/${id}`, data),
    delete: (id) => api.delete(`/workouts/${id}`),
};

const exerciseService = {
    getAll: (params) => api.get('/exercises', { params }),
    create: (data) => api.post('/exercises', data),
};

// Thunks
export const fetchWorkouts = createAsyncThunk(
    'workouts/fetchWorkouts',
    async (params, { rejectWithValue }) => {
        try {
            const response = await workoutService.getAll(params);
            return response;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

export const createWorkout = createAsyncThunk(
    'workouts/createWorkout',
    async (data, { rejectWithValue }) => {
        try {
            const response = await workoutService.create(data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

export const fetchExercises = createAsyncThunk(
    'workouts/fetchExercises',
    async (params, { rejectWithValue }) => {
        try {
            const response = await exerciseService.getAll(params);
            return response;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

const workoutsSlice = createSlice({
    name: 'workouts',
    initialState: {
        list: [],
        exercises: [],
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
            .addCase(fetchWorkouts.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchWorkouts.fulfilled, (state, action) => {
                state.loading = false;
                state.list = action.payload.data;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchWorkouts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message;
            })
            .addCase(createWorkout.fulfilled, (state, action) => {
                state.list.unshift(action.payload);
            })
            .addCase(fetchExercises.fulfilled, (state, action) => {
                state.exercises = action.payload.data;
            });
    },
});

export default workoutsSlice.reducer;
