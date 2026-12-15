import { combineReducers } from '@reduxjs/toolkit';
import { presenceReducer } from '../../modules/presence/store/presenceReducer';

export const rootReducer = combineReducers({
  presence: presenceReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
