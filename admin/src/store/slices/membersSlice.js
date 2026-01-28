import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { userService } from '../../services/api';

export const fetchMembers = createAsyncThunk(
    'members/fetchMembers',
    async (params, { rejectWithValue }) => {
        try {
            const response = await userService.getAll({ ...params, role: 'member' });
            return response;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

export const fetchMemberById = createAsyncThunk(
    'members/fetchMemberById',
    async (id, { rejectWithValue }) => {
        try {
            const response = await userService.getById(id);
            return response.data;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

export const updateMember = createAsyncThunk(
    'members/updateMember',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await userService.update(id, data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error);
        }
    }
);

const membersSlice = createSlice({
    name: 'members',
    initialState: {
        list: [],
        selected: null,
        loading: false,
        error: null,
        pagination: {
            page: 1,
            limit: 20,
            total: 0,
            pages: 1,
        },
    },
    reducers: {
        clearSelected: (state) => {
            state.selected = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchMembers.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMembers.fulfilled, (state, action) => {
                state.loading = false;
                state.list = action.payload.data;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchMembers.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload?.message || 'Failed to fetch members';
            })
            .addCase(fetchMemberById.fulfilled, (state, action) => {
                state.selected = action.payload;
            })
            .addCase(updateMember.fulfilled, (state, action) => {
                const index = state.list.findIndex((m) => m._id === action.payload._id);
                if (index !== -1) {
                    state.list[index] = action.payload;
                }
                state.selected = action.payload;
            });
    },
});

export const { clearSelected } = membersSlice.actions;
export default membersSlice.reducer;
