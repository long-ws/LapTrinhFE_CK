import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import type { Conversation } from '../../types';
import { PEOPLE_TYPE } from '../../constants/app.constants';
import { createPlaceholderUser } from '../../mappers/conversationMapper';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { checkUserExists } from '../../services/contactService';

export interface UseRouterConversationSelectionOptions {
  conversations: Conversation[];
  isLoadingConversations: boolean;
  onConversationSelected: (id: string) => void;
  onConversationAdded: (conversation: Conversation) => void;
  onConversationError: (message: string) => void;
}

interface RouterConversationState {
  notificationConversationId?: unknown;
  openContact?: unknown;
}

export function useRouterConversationSelection(
  options: UseRouterConversationSelectionOptions,
): void {
  const {
    conversations,
    isLoadingConversations,
    onConversationSelected,
    onConversationAdded,
    onConversationError,
  } = options;
  const location = useLocation();
  const navigate = useNavigate();
  const { conversationId: routeConversationId } = useParams();

  useEffect(() => {
    const routerState = location.state as RouterConversationState | null;
    const notificationId = routerState?.notificationConversationId;
    const contactName = routeConversationId !== undefined
      ? (routeConversationId.startsWith(`${PEOPLE_TYPE}:`)
        ? routeConversationId.slice(2)
        : routeConversationId.startsWith('1:') ? '' : routeConversationId)
      : typeof routerState?.openContact === 'string' ? routerState.openContact.trim() : '';

    if (typeof notificationId === 'string') {
      const matchingConversation = conversations.find(
        (conversation) => conversation.id === notificationId,
      );
      if (matchingConversation !== undefined) {
        onConversationSelected(matchingConversation.id);
        navigate(ROUTE_PATHS.CHAT, { replace: true, state: null });
      } else if (!isLoadingConversations) {
        navigate(ROUTE_PATHS.CHAT, { replace: true, state: null });
      }
      return;
    }

    if (contactName !== '') {
      if (isLoadingConversations) return;
      const existingConversation = conversations.find(
        (conversation) => conversation.type === 'direct'
          && conversation.name?.toLowerCase() === contactName.toLowerCase(),
      );
      if (existingConversation !== undefined) {
        onConversationSelected(existingConversation.id);
        navigate(ROUTE_PATHS.CHAT, { replace: true, state: null });
        return;
      }

      let isActive = true;
      const startConversation = async (): Promise<void> => {
        try {
          const exists = await checkUserExists(contactName);
          if (!isActive) return;

          if (!exists) {
            onConversationError('Không tìm thấy tài khoản này.');
            return;
          }

          const newConversation: Conversation = {
            id: `${PEOPLE_TYPE}:${contactName}`,
            type: 'direct',
            name: contactName,
            participants: [createPlaceholderUser(contactName)],
            unreadCount: 0,
            updatedAt: new Date().toISOString(),
          };
          onConversationAdded(newConversation);
          onConversationSelected(newConversation.id);
        } catch (error: unknown) {
          if (isActive) {
            onConversationError(
              error instanceof Error ? error.message : 'Không kiểm tra được tài khoản.',
            );
          }
        } finally {
          if (isActive) {
            navigate(ROUTE_PATHS.CHAT, { replace: true, state: null });
          }
        }
      };
      void startConversation();

      return () => {
        isActive = false;
      };
    }

    if (routeConversationId !== undefined && routeConversationId.startsWith('1:')) {
      const room = conversations.find((conversation) => conversation.id === routeConversationId);
      if (room !== undefined) onConversationSelected(room.id);
      if (!isLoadingConversations) navigate(ROUTE_PATHS.CHAT, { replace: true, state: null });
    }
  }, [
    conversations,
    isLoadingConversations,
    location.state,
    navigate,
    onConversationAdded,
    onConversationError,
    onConversationSelected,
    routeConversationId,
  ]);
}
