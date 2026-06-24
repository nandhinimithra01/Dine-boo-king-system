import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import restaurantReducer from './slices/restaurantSlice';
import reservationReducer from './slices/reservationSlice';
import waitlistReducer from './slices/waitlistSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    restaurants: restaurantReducer,
    reservations: reservationReducer,
    waitlist: waitlistReducer,
  },
});
