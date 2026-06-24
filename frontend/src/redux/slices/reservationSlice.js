import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reservations`;

const initialState = {
  reservations: [],
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
};

// Fetch user reservations
export const getReservations = createAsyncThunk(
  'reservations/getAll',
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
        throw new Error(data.message || 'Failed to fetch bookings');
      }
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

// Create reservation
export const createReservation = createAsyncThunk(
  'reservations/create',
  async (bookingData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const response = await fetch(`${API_URL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookingData)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Booking failed');
      }
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

// Cancel reservation
export const cancelReservation = createAsyncThunk(
  'reservations/cancel',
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
        throw new Error(data.message || 'Cancellation failed');
      }
      return data.reservation;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

export const reservationSlice = createSlice({
  name: 'reservations',
  initialState,
  reducers: {
    resetReservationState: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
    // Update local reservation status (e.g. from websocket events)
    updateLocalReservationStatus: (state, action) => {
      const { reservationId, status } = action.payload;
      const existing = state.reservations.find(r => r._id === reservationId);
      if (existing) {
        existing.status = status;
        if (status === 'cancelled') {
          existing.paymentStatus = 'refunded';
        }
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getReservations.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getReservations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.reservations = action.payload;
      })
      .addCase(getReservations.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(createReservation.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createReservation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.reservations.push(action.payload);
      })
      .addCase(createReservation.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(cancelReservation.fulfilled, (state, action) => {
        const index = state.reservations.findIndex(r => r._id === action.payload._id);
        if (index !== -1) {
          state.reservations[index] = action.payload;
        }
      });
  },
});

export const { resetReservationState, updateLocalReservationStatus } = reservationSlice.actions;
export default reservationSlice.reducer;
