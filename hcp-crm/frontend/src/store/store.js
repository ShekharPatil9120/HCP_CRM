import { configureStore } from '@reduxjs/toolkit';
import interactionSlice from './slices/interactionSlice';
import agentSlice from './slices/agentSlice';
import hcpSlice from './slices/hcpSlice';

export default configureStore({
  reducer: {
    interactions: interactionSlice,
    agent: agentSlice,
    hcps: hcpSlice,
  },
});