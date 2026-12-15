import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { ChatListEntryRaw, Conversation } from '../types/conversation.types';
import type { User } from '../../../shared/types/user.types';
import { mapChatListToConversations } from '../mappers/conversationMapper';
import { authService } from '../../auth/services/authService';
import { notify } from '../../../shared/notifications/notify';

let pendingUserListRequest: Promise<ChatListEntryRaw[]> | null = null;

function requestUserList(): Promise<ChatListEntryRaw[]> {
  if (pendingUserListRequest === null) {
    pendingUserListRequest = authService.getUserList().finally(() => {
      pendingUserListRequest = null;
    });
  }
  return pendingUserListRequest;
}

interface UseConversationsResult {
  conversations: Conversation[];
  conversationsRef: RefObject<Conversation[]>;
  selectedConversationId: string | null;
  selectedConversation: Conversation | null;
  setSelectedConversationId: (id: string | null) => void;
  filteredConversations: Conversation[];
  searchValue: string;
  setSearchValue: (value: string) => void;
  isLoadingConversations: boolean;
  replaceConversations: (conversations: Conversation[]) => void;
  removeConversation: (id: string) => void;
  appendConversationIfMissing: (conversation: Conversation) => void;
  updateConversationParticipants: (id: string, members: User[]) => void;
}

export function useConversations(): UseConversationsResult {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversationId, setSelectedConversationIdState] = useState<
    string | null
  >(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [searchValue, setSearchValue] = useState('');

  const conversationsRef = useRef(conversations);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  useEffect(() => {
    let isActive = true;

    requestUserList()
      .then((chatListEntries) => {
        if (isActive) {
          setConversations(mapChatListToConversations(chatListEntries));
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          notify.error(
            error instanceof Error
              ? error.message
              : 'Không tải được danh sách hội thoại.',
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoadingConversations(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const setSelectedConversationId = useCallback((id: string | null) => {
    setSelectedConversationIdState(id);
  }, []);

  const replaceConversations = useCallback(
    (nextConversations: Conversation[]) => {
      setConversations(nextConversations);
    },
    [],
  );

  const removeConversation = useCallback((id: string) => {
    setConversations((current) =>
      current.filter((conversation) => conversation.id !== id),
    );
    setSelectedConversationIdState((current) =>
      current === id ? null : current,
    );
  }, []);

  const appendConversationIfMissing = useCallback(
    (conversation: Conversation) => {
      setConversations((current) =>
        current.some((existing) => existing.id === conversation.id)
          ? current
          : [conversation, ...current],
      );
    },
    [],
  );

  const updateConversationParticipants = useCallback(
    (id: string, members: User[]) => {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === id
            ? { ...conversation, participants: members }
            : conversation,
        ),
      );
    },
    [],
  );

  const selectedConversation =
    conversations.find(
      (conversation) => conversation.id === selectedConversationId,
    ) ?? null;

  const filteredConversations = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();
    if (keyword === '') {
      return conversations;
    }
    return conversations.filter((conversation) =>
      (conversation.name ?? '').toLowerCase().includes(keyword),
    );
  }, [conversations, searchValue]);

  return {
    conversations,
    conversationsRef,
    selectedConversationId,
    selectedConversation,
    setSelectedConversationId,
    filteredConversations,
    searchValue,
    setSearchValue,
    isLoadingConversations,
    replaceConversations,
    removeConversation,
    appendConversationIfMissing,
    updateConversationParticipants,
  };
}
