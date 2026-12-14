import { RESET_PRESENCE, SET_ONLINE_STATUS } from './presenceActionTypes';

interface SetOnlineStatusAction {
  type: typeof SET_ONLINE_STATUS;
  payload: {
    username: string;
    isOnline: boolean;
  };
}

interface ResetPresenceAction {
  type: typeof RESET_PRESENCE;
}

export type PresenceAction = SetOnlineStatusAction | ResetPresenceAction;

export function setOnlineStatus(
  username: string,
  isOnline: boolean,
): SetOnlineStatusAction {
  return {
    type: SET_ONLINE_STATUS,
    payload: { username, isOnline },
  };
}

export function resetPresence(): ResetPresenceAction {
  return {
    type: RESET_PRESENCE,
  };
}
