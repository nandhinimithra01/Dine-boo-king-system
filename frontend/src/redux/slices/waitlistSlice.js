import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/waitlist`;

const initialState = {
  waitlistEntries: [],
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
};

// Fetch user's waitlist entries
export const getWaitlists = createAsyncThunk(
  'waitlist/getAll',
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const response = await fetch(`${API_URL}/user`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch waitlist');
      }
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

// Join waitlist
export const joinWaitlist = createAsyncThunk(
  'waitlist/join',
  async (waitData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const response = await fetch(`${API_URL}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(waitData)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to join waitlist');
      }
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

// Cancel waitlist entry
export const cancelWaitlist = createAsyncThunk(
  'waitlist/cancel',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const response = await fetch(`${API_URL}/${id}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to cancel waitlist entry');
      }
      return id;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

export const waitlistSlice = createSlice({
  name: 'waitlist',
  initialState,
  reducers: {
    resetWaitlistState: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
    // Handle websocket event where waitlisted user gets promoted to active booking
    promoteWaitlistLocal: (state, action) => {
      const { waitlistId } = action.payload;
      state.waitlistEntries = state.waitlistEntries.filter(w => w._id !== waitlistId);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getWaitlists.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getWaitlists.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.waitlistEntries = action.payload;
      })
      .addCase(getWaitlists.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(joinWaitlist.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(joinWaitlist.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.waitlistEntries.push(action.payload);
      })
      .addCase(joinWaitlist.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(cancelWaitlist.fulfilled, (state, action) => {
        state.waitlistEntries = state.waitlistEntries.filter(w => w._id !== action.payload);
      });
  },
});

export const { resetWaitlistState, promoteWaitlistLocal } = waitlistSlice.actions;
export default waitlistSlice.reducer;
