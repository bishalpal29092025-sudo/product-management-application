import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import productReducer from './slices/productSlice';
import activityReducer from './slices/activitySlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    activity: activityReducer,
  },
});

export default store;
