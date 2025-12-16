import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const initiatePayment = createAsyncThunk(
    'payments/initiatePayment',
    async (data, { rejectWithValue }) => {
        try {
            const response = await api.post('/payments', data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

const paymentsSlice = createSlice({
    name: 'payments',
    initialState: {
        currentPayment: null,
        loading: false,
        error: null,
        success: false,
    },
    reducers: {
        resetPayment: (state) => {
            state.success = false;
            state.error = null;
            state.currentPayment = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(initiatePayment.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.success = false;
            })
            .addCase(initiatePayment.fulfilled, (state, action) => {
                state.loading = false;
                state.success = true;
                state.currentPayment = action.payload;
            })
            .addCase(initiatePayment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Payment initiation failed';
            });
    },
});

export const { resetPayment } = paymentsSlice.actions;
export default paymentsSlice.reducer;
