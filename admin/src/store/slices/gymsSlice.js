import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { gymService } from '../../services/api';

export const fetchGyms = createAsyncThunk(
    'gyms/fetchGyms',
    async (params, { rejectWithValue }) => {
        try {
            const response = await gymService.getAll(params);
            return response;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

const gymsSlice = createSlice({
    name: 'gyms',
    initialState: {
        list: [],
        selectedGymId: localStorage.getItem('selectedGymId') || null,
        loading: false,
        error: null,
    },
    reducers: {
        setSelectedGym: (state, action) => {
            state.selectedGymId = action.payload;
            if (action.payload) {
                localStorage.setItem('selectedGymId', action.payload);
            } else {
                localStorage.removeItem('selectedGymId');
            }
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchGyms.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchGyms.fulfilled, (state, action) => {
                state.loading = false;
                state.list = action.payload.data;
            })
            .addCase(fetchGyms.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to fetch gyms';
            });
    },
});

export const { setSelectedGym } = gymsSlice.actions;
export default gymsSlice.reducer;
