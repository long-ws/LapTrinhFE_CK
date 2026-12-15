import { useSyncExternalStore } from 'react';
import { authService } from '../services/authService';
import type { AuthSession } from '../services/authService';

function subscribe(listener: () => void): () => void {
  return authService.subscribeSession(listener);
}

function getSnapshot(): AuthSession | null {
  return authService.getSession();
}

export function useSession(): AuthSession | null {
  return useSyncExternalStore(subscribe, getSnapshot);
}
