import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/restaurants`;

const initialState = {
  restaurants: [],
  currentRestaurant: null,
  currentTables: [],
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
};

// Fetch restaurants
export const getRestaurants = createAsyncThunk(
  'restaurants/getAll',
  async (filters = {}, thunkAPI) => {
    try {
      const { cuisine, search } = filters;
      let url = `${API_URL}`;
      const params = [];
      if (cuisine) params.push(`cuisine=${encodeURIComponent(cuisine)}`);
      if (search) params.push(`search=${encodeURIComponent(search)}`);
      if (params.length > 0) {
        url += `?${params.join('&')}`;
      }

      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch restaurants');
      }
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

// Fetch single restaurant details + tables
export const getRestaurantDetails = createAsyncThunk(
  'restaurants/getDetails',
  async (id, thunkAPI) => {
    try {
      const response = await fetch(`${API_URL}/${id}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch details');
      }
      return data; // { restaurant, tables }
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

// Create a restaurant (Admin)
export const createRestaurant = createAsyncThunk(
  'restaurants/create',
  async (restaurantData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const response = await fetch(`${API_URL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(restaurantData)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create restaurant');
      }
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

// Delete restaurant (Admin)
export const deleteRestaurant = createAsyncThunk(
  'restaurants/delete',
  async (id, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete restaurant');
      }
      return id;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

// Add table to restaurant (Admin)
export const addTable = createAsyncThunk(
  'restaurants/addTable',
  async ({ restaurantId, tableData }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const response = await fetch(`${API_URL}/${restaurantId}/tables`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(tableData)
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to add table');
      }
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.message);
    }
  }
);

export const restaurantSlice = createSlice({
  name: 'restaurants',
  initialState,
  reducers: {
    resetRestaurantState: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getRestaurants.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getRestaurants.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.restaurants = action.payload;
      })
      .addCase(getRestaurants.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getRestaurantDetails.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getRestaurantDetails.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.currentRestaurant = action.payload.restaurant;
        state.currentTables = action.payload.tables;
      })
      .addCase(getRestaurantDetails.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(createRestaurant.fulfilled, (state, action) => {
        state.restaurants.push(action.payload);
      })
      .addCase(deleteRestaurant.fulfilled, (state, action) => {
        state.restaurants = state.restaurants.filter(r => r._id !== action.payload);
      })
      .addCase(addTable.fulfilled, (state, action) => {
        state.currentTables.push(action.payload);
      });
  },
});

export const { resetRestaurantState } = restaurantSlice.actions;
export default restaurantSlice.reducer;
