import { useCallback, useEffect, useRef } from 'react';
import type { Conversation } from '../../conversation/types/conversation.types';
import { mapChatListToConversations } from '../../conversation/mappers/conversationMapper';
import { authService } from '../../auth/services/authService';
import { roomService } from '../services/roomService';
import { notify } from '../../../shared/notifications/notify';

interface UseRoomManagementOptions {
  onConversationsReplaced: (conversations: Conversation[]) => void;
  onConversationSelected: (id: string) => void;
  onConversationClosed: (conversationId: string) => void;
  onMessagesCleared: (conversationId: string) => void;
  onDetailClosed: () => void;
}

interface UseRoomManagementResult {
  createRoom: (roomName: string) => Promise<void>;
  joinRoom: (roomName: string) => Promise<void>;
  leaveRoom: (conversationId: string, roomName: string) => Promise<void>;
}

export function useRoomManagement(
  options: UseRoomManagementOptions,
): UseRoomManagementResult {
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const refreshConversations = useCallback(async (): Promise<
    Conversation[]
  > => {
    const refreshedConversations = mapChatListToConversations(
      await authService.getUserList(),
    );
    optionsRef.current.onConversationsReplaced(refreshedConversations);
    return refreshedConversations;
  }, []);

  const createRoom = useCallback(
    async (roomName: string) => {
      const { onConversationSelected } = optionsRef.current;
      await roomService.createRoom(roomName);

      const refreshedConversations = await refreshConversations();
      const createdConversation = refreshedConversations.find(
        (conversation) =>
          conversation.type === 'group' &&
          conversation.name === roomName.trim(),
      );
      if (createdConversation !== undefined) {
        onConversationSelected(createdConversation.id);
      }
    },
    [refreshConversations],
  );

  const joinRoom = useCallback(
    async (roomName: string) => {
      const { onConversationSelected } = optionsRef.current;
      await roomService.joinRoom(roomName);

      const refreshedConversations = await refreshConversations();
      const joinedConversation = refreshedConversations.find(
        (conversation) =>
          conversation.type === 'group' &&
          conversation.name === roomName.trim(),
      );
      if (joinedConversation !== undefined) {
        onConversationSelected(joinedConversation.id);
      }
    },
    [refreshConversations],
  );

  const leaveRoom = useCallback(
    async (conversationId: string, roomName: string) => {
      const {
        onMessagesCleared,
        onConversationClosed,
        onDetailClosed,
      } = optionsRef.current;
      try {
        await roomService.leaveRoom(roomName);

        await refreshConversations();
        onMessagesCleared(conversationId);
        onConversationClosed(conversationId);
      } catch (error: unknown) {
        notify.error(
          error instanceof Error ? error.message : 'Không rời được phòng.',
        );
      } finally {
        onDetailClosed();
      }
    },
    [refreshConversations],
  );

  return { createRoom, joinRoom, leaveRoom };
}
