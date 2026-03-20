import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

export const fetchHCPs = createAsyncThunk(
  'hcps/fetchHCPs',
  async () => {
    const response = await axios.get(`${API_BASE}/hcps/`);
    return response.data;
  }
);

export const searchHCPs = createAsyncThunk(
  'hcps/searchHCPs',
  async (query) => {
    const response = await axios.get(`${API_BASE}/hcps/search?q=${query}`);
    return response.data;
  }
);

const hcpSlice = createSlice({
  name: 'hcps',
  initialState: {
    list: [],
    searchResults: [],
    loading: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHCPs.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchHCPs.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(searchHCPs.fulfilled, (state, action) => {
        state.searchResults = action.payload;
      });
  },
});

export default hcpSlice.reducer;