import { useEffect, useMemo, useRef } from 'react';
import type { Conversation } from '../../conversation/types/conversation.types';
import { ONLINE_POLL_INTERVAL_MS } from '../constants/presence.constants';
import { onlineStatusService } from '../services/onlineStatusService';
import { authService } from '../../auth/services/authService';
import { useSession } from '../../auth/hooks/useSession';
import { setOnlineStatus } from '../store/presenceActions';
import { useAppDispatch } from '../../../shared/hooks/useAppDispatch';

function collectContactUsernames(
  conversations: Conversation[],
  currentUsername: string | undefined,
): string[] {
  const usernames = new Set<string>();
  if (currentUsername !== undefined) {
    usernames.add(currentUsername);
  }
  for (const conversation of conversations) {
    if (conversation.type === 'direct') {
      if (conversation.name !== undefined) {
        usernames.add(conversation.name);
      }
      continue;
    }
    for (const participant of conversation.participants) {
      usernames.add(participant.fullName);
    }
  }
  return [...usernames];
}

export function useOnlineStatusPolling(conversations: Conversation[]): void {
  const dispatch = useAppDispatch();
  const currentUsername = useSession()?.username;

  const contactUsernames = useMemo(
    function selectContactUsernames() {
      return collectContactUsernames(conversations, currentUsername);
    },
    [conversations, currentUsername],
  );

  const contactUsernamesKey = useMemo(
    function buildContactKey() {
      return [...contactUsernames].sort().join('\u0000');
    },
    [contactUsernames],
  );

  const contactUsernamesRef = useRef(contactUsernames);
  useEffect(
    function keepLatestContactUsernames() {
      contactUsernamesRef.current = contactUsernames;
    },
    [contactUsernames],
  );

  useEffect(
    function startOnlineStatusPolling() {
      if (contactUsernamesKey === '') {
        return;
      }

      let isActive = true;
      let isRefreshing = false;

      async function refreshOnlineStatuses(): Promise<void> {
        if (isRefreshing) {
          return;
        }
        isRefreshing = true;

        try {
          try {
            await authService.ensureAuthenticated();
          } catch {
            return;
          }

          for (const username of contactUsernamesRef.current) {
            try {
              const isOnline = await onlineStatusService.checkOnline(username);
              if (!isActive) {
                return;
              }
              dispatch(setOnlineStatus(username, isOnline));
            } catch {
              // Bỏ qua lỗi trạng thái của từng người dùng để tiếp tục kiểm tra người kế tiếp.
            }
          }
        } finally {
          isRefreshing = false;
        }
      }

      void refreshOnlineStatuses();
      const intervalId = window.setInterval(() => {
        void refreshOnlineStatuses();
      }, ONLINE_POLL_INTERVAL_MS);

      function stopPolling(): void {
        isActive = false;
        window.clearInterval(intervalId);
      }

      return stopPolling;
    },
    [contactUsernamesKey, dispatch],
  );
}
