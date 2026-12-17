import { useEffect, useMemo, useRef } from 'react';
import type { Conversation } from '../../conversation/types/conversation.types';
import {
  MIN_ONLINE_CHECK_GAP_MS,
  ONLINE_POLL_INTERVAL_MS,
} from '../constants/presence.constants';
import { onlineStatusService } from '../services/onlineStatusService';
import { authService } from '../../auth/services/authService';
import { setOnlineStatus } from '../store/presenceActions';
import { useAppDispatch } from '../../../shared/hooks/useAppDispatch';

function collectContactUsernames(conversations: Conversation[]): string[] {
  const usernames = new Set<string>();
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

  const contactUsernames = useMemo(
    function selectContactUsernames() {
      return collectContactUsernames(conversations);
    },
    [conversations],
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
      let isChecking = false;

      const stepIntervalMs = Math.max(
        ONLINE_POLL_INTERVAL_MS / contactUsernamesRef.current.length,
        MIN_ONLINE_CHECK_GAP_MS,
      );

      let nextIndex = 0;

      async function checkNextContact(): Promise<void> {
        if (isChecking) {
          return;
        }
        const usernames = contactUsernamesRef.current;
        if (usernames.length === 0) {
          return;
        }
        isChecking = true;

        const username = usernames[nextIndex % usernames.length];
        nextIndex = (nextIndex + 1) % usernames.length;

        try {
          try {
            await authService.ensureAuthenticated();
          } catch {
            return;
          }

          const isOnline = await onlineStatusService.checkOnline(username);
          if (!isActive) {
            return;
          }
          dispatch(setOnlineStatus(username, isOnline));
        } catch {
          // Bỏ qua lỗi trạng thái của từng người dùng để bước kế tiếp vẫn chạy.
        } finally {
          isChecking = false;
        }
      }

      void checkNextContact();
      const intervalId = window.setInterval(() => {
        void checkNextContact();
      }, stepIntervalMs);

      function stopPolling(): void {
        isActive = false;
        window.clearInterval(intervalId);
      }

      return stopPolling;
    },
    [contactUsernamesKey, dispatch],
  );
}
