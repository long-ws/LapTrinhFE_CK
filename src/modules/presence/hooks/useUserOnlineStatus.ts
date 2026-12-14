import { useAppSelector } from '../../../shared/hooks/useAppSelector';
import { selectIsUserOnline } from '../store/presenceSelectors';

export function useUserOnlineStatus(username: string | undefined): boolean {
  return useAppSelector(function selectOnlineStatus(state) {
    if (username === undefined) {
      return false;
    }
    return selectIsUserOnline(state, username);
  });
}
