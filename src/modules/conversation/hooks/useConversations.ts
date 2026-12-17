import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { ChatListEntryRaw, Conversation } from '../types/conversation.types';
import type { User } from '../../../shared/types/user.types';
import { mapChatListToConversations } from '../mappers/conversationMapper';
import { authService } from '../../auth/services/authService';
import { notify } from '../../../shared/notifications/notify';
import {
  loadHiddenConversationIds,
  loadRemovedConversationIds,
  saveHiddenConversationIds,
  saveRemovedConversationIds,
} from '../utils/conversationVisibility';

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
  hiddenConversations: Conversation[];
  searchValue: string;
  setSearchValue: (value: string) => void;
  isLoadingConversations: boolean;
  replaceConversations: (conversations: Conversation[]) => void;
  removeConversation: (id: string) => void;
  appendConversationIfMissing: (conversation: Conversation) => void;
  updateConversationParticipants: (id: string, members: User[]) => void;
  hideConversation: (id: string) => void;
  unhideConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
}

export function useConversations(): UseConversationsResult {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversationId, setSelectedConversationIdState] = useState<
    string | null
  >(null);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [searchValue, setSearchValue] = useState('');
  const [hiddenIds, setHiddenIds] = useState<string[]>(() =>
    loadHiddenConversationIds(),
  );
  const [removedIds, setRemovedIds] = useState<string[]>(() =>
    loadRemovedConversationIds(),
  );

  useEffect(() => {
    saveHiddenConversationIds(hiddenIds);
  }, [hiddenIds]);

  useEffect(() => {
    saveRemovedConversationIds(removedIds);
  }, [removedIds]);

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
      setHiddenIds((current) =>
        current.filter((value) => value !== conversation.id),
      );
      setRemovedIds((current) =>
        current.filter((value) => value !== conversation.id),
      );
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

  const hideConversation = useCallback((id: string) => {
    setHiddenIds((current) => (current.includes(id) ? current : [...current, id]));
    setSelectedConversationIdState((current) => (current === id ? null : current));
  }, []);

  const unhideConversation = useCallback((id: string) => {
    setHiddenIds((current) => current.filter((value) => value !== id));
  }, []);

  const deleteConversation = useCallback((id: string) => {
    setRemovedIds((current) => (current.includes(id) ? current : [...current, id]));
    setHiddenIds((current) => current.filter((value) => value !== id));
    setSelectedConversationIdState((current) => (current === id ? null : current));
  }, []);

  const hiddenIdSet = useMemo(() => new Set(hiddenIds), [hiddenIds]);
  const removedIdSet = useMemo(() => new Set(removedIds), [removedIds]);

  const visibleConversations = useMemo(
    () =>
      conversations.filter(
        (conversation) =>
          !hiddenIdSet.has(conversation.id) &&
          !removedIdSet.has(conversation.id),
      ),
    [conversations, hiddenIdSet, removedIdSet],
  );

  const hiddenConversations = useMemo(
    () =>
      conversations.filter(
        (conversation) =>
          hiddenIdSet.has(conversation.id) &&
          !removedIdSet.has(conversation.id),
      ),
    [conversations, hiddenIdSet, removedIdSet],
  );

  const selectedConversation =
    conversations.find(
      (conversation) => conversation.id === selectedConversationId,
    ) ?? null;

  const filteredConversations = useMemo(() => {
    const keyword = searchValue.trim().toLowerCase();
    if (keyword === '') {
      return visibleConversations;
    }
    return visibleConversations.filter((conversation) =>
      (conversation.name ?? '').toLowerCase().includes(keyword),
    );
  }, [visibleConversations, searchValue]);

  return {
    conversations,
    conversationsRef,
    selectedConversationId,
    selectedConversation,
    setSelectedConversationId,
    filteredConversations,
    hiddenConversations,
    searchValue,
    setSearchValue,
    isLoadingConversations,
    replaceConversations,
    removeConversation,
    appendConversationIfMissing,
    updateConversationParticipants,
    hideConversation,
    unhideConversation,
    deleteConversation,
  };
}
