import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  products: [],
  page: 1,
  pages: 1,
  total: 0,
  productDetails: null,
  isLoading: false,
  error: null,
};

const authHeaders = (getState) => {
  const { auth: { userInfo } } = getState();
  return {
    headers: {
      Authorization: `Bearer ${userInfo?.token}`,
    },
  };
};

export const fetchProducts = createAsyncThunk('products/fetch', async (query = '', { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.get(`/api/products?${query}`, authHeaders(getState));
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const fetchProductDetails = createAsyncThunk('products/fetchDetails', async (id, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.get(`/api/products/${id}`, authHeaders(getState));
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const createProduct = createAsyncThunk('products/create', async (productData, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.post('/api/products', productData, authHeaders(getState));
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const updateProduct = createAsyncThunk('products/update', async (product, { getState, rejectWithValue }) => {
  try {
    const { data } = await axios.put(`/api/products/${product._id}`, product, authHeaders(getState));
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const deleteProduct = createAsyncThunk('products/delete', async (id, { getState, rejectWithValue }) => {
  try {
    await axios.delete(`/api/products/${id}`, authHeaders(getState));
    return id; // Return the id to remove it from state
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message);
  }
});

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    // Fetch
    builder.addCase(fetchProducts.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchProducts.fulfilled, (state, action) => {
      state.isLoading = false;
      state.products = action.payload.products;
      state.page = action.payload.page;
      state.pages = action.payload.pages;
      state.total = action.payload.total;
    });
    builder.addCase(fetchProducts.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Fetch Details
    builder.addCase(fetchProductDetails.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(fetchProductDetails.fulfilled, (state, action) => {
      state.isLoading = false;
      state.productDetails = action.payload;
    });
    builder.addCase(fetchProductDetails.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    });

    // Create
    builder.addCase(createProduct.fulfilled, (state, action) => {
      state.products.unshift(action.payload);
      state.total += 1;
    });

    // Update
    builder.addCase(updateProduct.fulfilled, (state, action) => {
      const index = state.products.findIndex(p => p._id === action.payload._id);
      if (index !== -1) {
        state.products[index] = action.payload;
      }
    });

    // Delete
    builder.addCase(deleteProduct.fulfilled, (state, action) => {
      state.products = state.products.filter(p => p._id !== action.payload);
      state.total = Math.max(0, state.total - 1);
    });
  },
});

export default productSlice.reducer;
