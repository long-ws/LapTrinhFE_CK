import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { Conversation } from '../../conversation/types/conversation.types';
import type { Message } from '../types/message.types';
import {
  SOCKET_EVENTS,
  SOCKET_STATUS,
} from '../../../shared/constants/socket.constants';
import { chatService } from '../services/chatService';
import { websocketService } from '../../../shared/services/websocketService';
import { notify } from '../../../shared/notifications/notify';

interface UseIncomingChatOptions {
  conversationsRef: RefObject<Conversation[]>;
  onConversationDiscovered: (conversation: Conversation) => void;
  onMessageReceived: (message: Message) => void;
}

export function useIncomingChat(options: UseIncomingChatOptions): void {
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(
    () =>
      websocketService.onMessage((response) => {
        const currentOptions = optionsRef.current;

        if (
          response.event === SOCKET_EVENTS.SEND_CHAT &&
          response.status === SOCKET_STATUS.ERROR
        ) {
          notify.error(response.mes ?? 'Máy chủ từ chối gửi tin nhắn.');
          return;
        }

        const incomingChat = chatService.resolveIncomingChat(
          response,
          currentOptions.conversationsRef.current,
        );
        if (incomingChat === null) {
          return;
        }

        if (!incomingChat.isKnownConversation) {
          currentOptions.onConversationDiscovered(incomingChat.conversation);
        }
        currentOptions.onMessageReceived(incomingChat.message);
      }),
    [],
  );
}
