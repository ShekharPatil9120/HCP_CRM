import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

export const fetchInteractions = createAsyncThunk(
  'interactions/fetchInteractions',
  async () => {
    const response = await axios.get(`${API_BASE}/interactions/`);
    return response.data;
  }
);

export const createInteraction = createAsyncThunk(
  'interactions/createInteraction',
  async (interaction) => {
    const response = await axios.post(`${API_BASE}/interactions/`, interaction);
    return response.data;
  }
);

export const updateInteraction = createAsyncThunk(
  'interactions/updateInteraction',
  async ({ id, updates }) => {
    const response = await axios.put(`${API_BASE}/interactions/${id}`, updates);
    return response.data;
  }
);

export const deleteInteraction = createAsyncThunk(
  'interactions/deleteInteraction',
  async (id) => {
    await axios.delete(`${API_BASE}/interactions/${id}`);
    return id;
  }
);

const interactionSlice = createSlice({
  name: 'interactions',
  initialState: {
    list: [],
    loading: false,
    error: null,
    selected: null,
  },
  reducers: {
    setSelected: (state, action) => {
      state.selected = action.payload;
    },
    clearSelected: (state) => {
      state.selected = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createInteraction.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
      })
      .addCase(updateInteraction.fulfilled, (state, action) => {
        const index = state.list.findIndex(i => i.id === action.payload.id);
        if (index !== -1) {
          state.list[index] = action.payload;
        }
      })
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.list = state.list.filter(i => i.id !== action.payload);
      });
  },
});

export const { setSelected, clearSelected } = interactionSlice.actions;

export default interactionSlice.reducer;