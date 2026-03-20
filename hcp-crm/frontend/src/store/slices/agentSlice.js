import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

export const sendAgentMessage = createAsyncThunk(
  'agent/sendAgentMessage',
  async ({ message, sessionId, history }) => {
    const response = await axios.post(`${API_BASE}/agent/chat`, {
      message,
      session_id: sessionId,
      history,
    });
    return response.data;
  }
);

const agentSlice = createSlice({
  name: 'agent',
  initialState: {
    messages: [],
    loading: false,
    lastAction: '',
    lastInteractionId: 0,
  },
  reducers: {
    clearChat: (state) => {
      state.messages = [];
    },
    addUserMessage: (state, action) => {
      state.messages.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendAgentMessage.pending, (state) => {
        state.loading = true;
      })
      .addCase(sendAgentMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
        const lastMsg = action.payload[action.payload.length - 1];
        if (lastMsg) {
          state.lastAction = lastMsg.action_taken;
          state.lastInteractionId = lastMsg.interaction_id;
        }
      })
      .addCase(sendAgentMessage.rejected, (state, action) => {
        state.loading = false;
      });
  },
});

export const { clearChat, addUserMessage } = agentSlice.actions;

export default agentSlice.reducer;