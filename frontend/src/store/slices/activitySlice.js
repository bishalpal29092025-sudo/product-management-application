import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const authHeaders = (getState) => {
  const { auth: { userInfo } } = getState();
  return {
    headers: {
      Authorization: `Bearer ${userInfo?.token}`,
    },
  };
};

export const fetchActivity = createAsyncThunk('activity/fetch', async (_, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.get('/api/activity', authHeaders(getState));
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message);
  }
});

const activitySlice = createSlice({
  name: 'activity',
  initialState: {
    logs: [],
    isLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivity.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchActivity.fulfilled, (state, action) => {
        state.isLoading = false;
        state.logs = action.payload;
      })
      .addCase(fetchActivity.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export default activitySlice.reducer;
