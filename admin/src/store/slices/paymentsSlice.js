import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { paymentService } from '../../services/api';

export const fetchPayments = createAsyncThunk(
    'payments/fetchPayments',
    async (params, { rejectWithValue }) => {
        try {
            const response = await paymentService.getAll(params);
            return response;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

export const initiatePayment = createAsyncThunk(
    'payments/initiatePayment',
    async (data, { rejectWithValue }) => {
        try {
            const response = await paymentService.create(data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

const paymentsSlice = createSlice({
    name: 'payments',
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
            .addCase(fetchPayments.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchPayments.fulfilled, (state, action) => {
                state.loading = false;
                state.list = action.payload.data;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchPayments.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message;
            })
            .addCase(initiatePayment.fulfilled, (state, action) => {
                state.list.unshift(action.payload);
            });
    },
});

export default paymentsSlice.reducer;
