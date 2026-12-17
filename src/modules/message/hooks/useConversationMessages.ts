import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { Conversation } from '../../conversation/types/conversation.types';
import type { Message, MessageReply } from '../types/message.types';
import type { User } from '../../../shared/types/user.types';
import { PAGINATION } from '../../../shared/constants/app.constants';
import { chatService } from '../services/chatService';
import { DateTimeHelper } from '../../../shared/utils/datetime';
import { notify } from '../../../shared/notifications/notify';

interface UseConversationMessagesOptions {
  conversations: Conversation[];
  selectedConversationId: string | null;
  conversationsRef: RefObject<Conversation[]>;
  currentUserId: string;
  onMembersLoaded: (conversationId: string, members: User[]) => void;
}

interface UseConversationMessagesResult {
  conversationMessages: Message[];
  isLoadingMessages: boolean;
  isLoadingOlderMessages: boolean;
  hasOlderMessages: boolean;
  sendMessage: (content: string, replyTo?: MessageReply) => Promise<void>;
  loadOlderMessages: () => Promise<void>;
  appendIncomingMessage: (message: Message) => void;
  deleteMessageForMe: (message: Message) => void;
  clearMessagesForConversation: (conversationId: string) => void;
}

function getHiddenMessagesStorageKey(username: string): string {
  return `chat-hidden-messages:${username}`;
}

function loadHiddenMessageKeys(username: string): string[] {
  try {
    const stored = localStorage.getItem(getHiddenMessagesStorageKey(username));
    const parsed: unknown = stored === null ? [] : JSON.parse(stored);
    return Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')
      ? parsed
      : [];
  } catch {
    return [];
  }
}

function getHiddenMessageKey(message: Message): string {
  return JSON.stringify([message.conversationId, message.id]);
}

export function useConversationMessages(
  options: UseConversationMessagesOptions,
): UseConversationMessagesResult {
  const {
    conversations,
    selectedConversationId,
    conversationsRef,
    currentUserId,
    onMembersLoaded,
  } = options;

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isLoadingOlderMessages, setIsLoadingOlderMessages] = useState(false);
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hiddenMessageKeys, setHiddenMessageKeys] = useState<string[]>(() =>
    loadHiddenMessageKeys(currentUserId),
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        getHiddenMessagesStorageKey(currentUserId),
        JSON.stringify(hiddenMessageKeys),
      );
    } catch {
      notify.error('Không thể lưu danh sách tin nhắn đã xóa trên thiết bị này.');
    }
  }, [currentUserId, hiddenMessageKeys]);

  const selectedConversationIdRef = useRef(selectedConversationId);
  useEffect(() => {
    selectedConversationIdRef.current = selectedConversationId;
  }, [selectedConversationId]);

  const onMembersLoadedRef = useRef(onMembersLoaded);
  useEffect(() => {
    onMembersLoadedRef.current = onMembersLoaded;
  }, [onMembersLoaded]);

  const findSelectedConversation = useCallback(
    (): Conversation | null =>
      conversationsRef.current.find(
        (item) => item.id === selectedConversationIdRef.current,
      ) ?? null,
    [conversationsRef],
  );

  const isSelectedConversationAvailable = conversations.some(
    (conversation) => conversation.id === selectedConversationId,
  );

  useEffect(() => {
    if (selectedConversationId === null || !isSelectedConversationAvailable) {
      return;
    }
    const conversation = conversationsRef.current.find(
      (item) => item.id === selectedConversationId,
    );
    if (conversation === undefined) return;

    let isActive = true;

    const loadInitialMessages = async () => {
      setIsLoadingMessages(true);
      setCurrentPage(1);
      setHasOlderMessages(false);
      try {
        const { messages: loadedMessages, members } =
          await chatService.loadMessages(conversation, 1);
        if (!isActive) return;
        setMessages((current) => [
          ...current.filter(
            (message) => message.conversationId !== conversation.id,
          ),
          ...loadedMessages,
        ]);
        if (members.length > 0) {
          onMembersLoadedRef.current(conversation.id, members);
        }
        setHasOlderMessages(
          loadedMessages.length >= PAGINATION.MESSAGES_PER_PAGE,
        );
      } catch (error: unknown) {
        if (isActive) {
          notify.error(
            error instanceof Error
              ? error.message
              : 'Không tải được lịch sử tin nhắn.',
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingMessages(false);
        }
      }
    };

    void loadInitialMessages();
    return () => {
      isActive = false;
    };
  }, [
    selectedConversationId,
    isSelectedConversationAvailable,
    conversationsRef,
  ]);

  const sendMessage = useCallback(
    async (content: string, replyTo?: MessageReply) => {
      const conversation = findSelectedConversation();
      if (conversation === null) {
        return;
      }
      try {
        const sentMessage = await chatService.sendMessage(
          conversation,
          content,
          replyTo,
        );
        setMessages((current) =>
          current.some((message) => message.id === sentMessage.id)
            ? current
            : [...current, sentMessage],
        );
      } catch (error: unknown) {
        notify.error(
          error instanceof Error ? error.message : 'Không gửi được tin nhắn.',
        );
      }
    },
    [findSelectedConversation],
  );

  const loadOlderMessages = useCallback(async () => {
    const conversation = findSelectedConversation();
    if (conversation === null || isLoadingOlderMessages) {
      return;
    }
    const nextPage = currentPage + 1;
    setIsLoadingOlderMessages(true);
    try {
      const { messages: olderMessages } = await chatService.loadMessages(
        conversation,
        nextPage,
      );
      setMessages((current) => {
        const existingIds = new Set(current.map((message) => message.id));
        const uniqueOlderMessages = olderMessages.filter(
          (message) => !existingIds.has(message.id),
        );
        return [...uniqueOlderMessages, ...current];
      });
      setCurrentPage(nextPage);
      setHasOlderMessages(olderMessages.length >= PAGINATION.MESSAGES_PER_PAGE);
    } catch (error: unknown) {
      notify.error(
        error instanceof Error
          ? error.message
          : 'Không tải được tin nhắn cũ hơn.',
      );
    } finally {
      setIsLoadingOlderMessages(false);
    }
  }, [findSelectedConversation, isLoadingOlderMessages, currentPage]);

  const appendIncomingMessage = useCallback(
    (incomingMessage: Message) => {
      setMessages((current) => {
        if (current.some((message) => message.id === incomingMessage.id)) {
          return current;
        }
        const isOwnEcho =
          incomingMessage.senderId === currentUserId &&
          current.some(
            (message) =>
              message.id.startsWith('local-') &&
              message.senderId === incomingMessage.senderId &&
              message.conversationId === incomingMessage.conversationId &&
              message.content === incomingMessage.content,
          );
        return isOwnEcho ? current : [...current, incomingMessage];
      });
    },
    [currentUserId],
  );

  const clearMessagesForConversation = useCallback((conversationId: string) => {
    setMessages((current) =>
      current.filter((message) => message.conversationId !== conversationId),
    );
  }, []);

  const deleteMessageForMe = useCallback((message: Message) => {
    const hiddenKey = getHiddenMessageKey(message);
    setHiddenMessageKeys((current) =>
      current.includes(hiddenKey) ? current : [...current, hiddenKey],
    );
  }, []);

  const hiddenMessageKeySet = useMemo(
    () => new Set(hiddenMessageKeys),
    [hiddenMessageKeys],
  );

  const conversationMessages = useMemo(
    () =>
      messages
        .filter(
          (message) =>
            message.conversationId === selectedConversationId &&
            !hiddenMessageKeySet.has(getHiddenMessageKey(message)),
        )
        .sort((first, second) =>
          DateTimeHelper.compareAscending(first.createdAt, second.createdAt),
        ),
    [messages, selectedConversationId, hiddenMessageKeySet],
  );

  return {
    conversationMessages,
    isLoadingMessages,
    isLoadingOlderMessages,
    hasOlderMessages,
    sendMessage,
    loadOlderMessages,
    appendIncomingMessage,
    deleteMessageForMe,
    clearMessagesForConversation,
  };
}
