import { useCallback, useEffect, useRef } from 'react';
import type { Conversation } from '../../conversation/types/conversation.types';
import { mapChatListToConversations } from '../../conversation/mappers/conversationMapper';
import { authService } from '../../auth/services/authService';
import { chatService } from '../../message/services/chatService';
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
  createRoom: (roomName: string, memberNames?: string[]) => Promise<void>;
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

  const sendRoomInvites = useCallback(
    async (roomName: string, memberNames: string[]) => {
      if (memberNames.length === 0) {
        return;
      }

      const invitation = `Bạn được mời vào phòng chat "${roomName}". Hãy dùng chức năng "Tham gia phòng" và nhập tên phòng để tham gia.`;
      const failedMembers: string[] = [];
      for (const memberName of memberNames) {
        try {
          await chatService.sendDirectMessage(memberName, invitation);
        } catch {
          failedMembers.push(memberName);
        }
      }

      if (failedMembers.length > 0) {
        notify.error(
          `Không gửi được lời mời tới: ${failedMembers.join(', ')}.`,
        );
      } else {
        notify.success(
          `Đã gửi lời mời vào phòng tới ${memberNames.length} người.`,
        );
      }
    },
    [],
  );

  const createRoom = useCallback(
    async (roomName: string, memberNames: string[] = []) => {
      const { onConversationSelected } = optionsRef.current;
      const trimmedRoomName = roomName.trim();
      await roomService.createRoom(trimmedRoomName);

      await sendRoomInvites(trimmedRoomName, memberNames);

      const refreshedConversations = await refreshConversations();
      const createdConversation = refreshedConversations.find(
        (conversation) =>
          conversation.type === 'group' &&
          conversation.name === trimmedRoomName,
      );
      if (createdConversation !== undefined) {
        onConversationSelected(createdConversation.id);
      }
    },
    [refreshConversations, sendRoomInvites],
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
