import { RESET_PRESENCE, SET_ONLINE_STATUS } from './presenceActionTypes';
import type { PresenceAction } from './presenceActions';

interface PresenceState {
  onlineStatusByUsername: Record<string, boolean>;
}

const initialPresenceState: PresenceState = {
  onlineStatusByUsername: {},
};

export function presenceReducer(
  state: PresenceState = initialPresenceState,
  action: PresenceAction,
): PresenceState {
  switch (action.type) {
    case SET_ONLINE_STATUS:
      return {
        ...state,
        onlineStatusByUsername: {
          ...state.onlineStatusByUsername,
          [action.payload.username]: action.payload.isOnline,
        },
      };

    case RESET_PRESENCE:
      return initialPresenceState;

    default:
      return state;
  }
}
