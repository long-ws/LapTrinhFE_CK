import { useSyncExternalStore } from 'react';
import type { ConnectionStatus } from '../constants/socket.constants';
import { websocketService } from '../services/websocketService';

function subscribe(listener: () => void): () => void {
  return websocketService.subscribeConnectionStatus(listener);
}

function getSnapshot(): ConnectionStatus {
  return websocketService.getConnectionStatus();
}

export function useConnectionStatus(): ConnectionStatus {
  return useSyncExternalStore(subscribe, getSnapshot);
}
