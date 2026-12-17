import {
  ROOM_TYPE,
  SEND_CHAT_TYPE_PEOPLE,
  SEND_CHAT_TYPE_ROOM,
} from '../../../shared/constants/app.constants';
import {
  SOCKET_EVENTS,
  SOCKET_STATUS,
} from '../../../shared/constants/socket.constants';
import {
  createConversationFromBroadcast,
  createPlaceholderUser,
  isRoomMemberPayload,
  mapRoomMemberPayloadToUser,
} from '../../conversation/mappers/conversationMapper';
import {
  createPendingMessage,
  isBroadcastMessagePayload,
  isChatMessagePayload,
  mapPayloadToMessage,
} from '../mappers/messageMapper';
import {
  encodeMessageForServer,
  encodeMessageWithReply,
} from '../utils/messageCodec';
import type { Conversation } from '../../conversation/types/conversation.types';
import type { ChatMessage, Message, MessageReply } from '../types/message.types';
import type { RoomInfo } from '../../room/types/room.types';
import type { SocketResponse } from '../../../shared/types/socket.types';
import type { User } from '../../../shared/types/user.types';
import { authService } from '../../auth/services/authService';
import { roomService } from '../../room/services/roomService';
import { websocketService } from '../../../shared/services/websocketService';

interface ConversationMessages {
  messages: Message[];
  members: User[];
}

interface IncomingChat {
  message: Message;
  conversation: Conversation;
  isKnownConversation: boolean;
}

class ChatService {
  public async loadMessages(
    conversation: Conversation,
    page: number = 1,
  ): Promise<ConversationMessages> {
    await authService.ensureAuthenticated();
    if (conversation.name === undefined) {
      return { messages: [], members: [] };
    }

    const isRoom = conversation.type === 'group';
    const event = isRoom
      ? SOCKET_EVENTS.GET_ROOM_CHAT_MES
      : SOCKET_EVENTS.GET_PEOPLE_CHAT_MES;
    const chatHistoryQuery = { name: conversation.name, page };
    let chatHistoryResponse: ChatMessage[] | RoomInfo;
    try {
      chatHistoryResponse = await websocketService.send<
        ChatMessage[] | RoomInfo
      >(event, chatHistoryQuery);
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message.toLowerCase() : '';
      const isNotMember =
        isRoom &&
        (reason.includes('not in this room') ||
          reason.includes('not in room') ||
          reason.includes('not a member'));
      if (!isNotMember) throw error;

      await roomService.joinRoom(conversation.name);
      chatHistoryResponse = await websocketService.send<
        ChatMessage[] | RoomInfo
      >(event, chatHistoryQuery);
    }

    return {
      messages: this.extractMessages(chatHistoryResponse).map((rawMessage) =>
        mapPayloadToMessage(rawMessage, conversation.id),
      ),
      members: this.extractMembers(chatHistoryResponse),
    };
  }

  public async sendMessage(
    conversation: Conversation,
    content: string,
    replyTo?: MessageReply,
  ): Promise<Message> {
    await authService.ensureAuthenticated();
    if (conversation.name === undefined) {
      throw new Error('Cuộc trò chuyện chưa có tên hợp lệ.');
    }

    const chatType =
      conversation.type === 'group'
        ? SEND_CHAT_TYPE_ROOM
        : SEND_CHAT_TYPE_PEOPLE;
    await websocketService.sendOneWay(SOCKET_EVENTS.SEND_CHAT, {
      type: chatType,
      to: conversation.name,
      mes: encodeMessageWithReply(content, replyTo),
    });

    const senderUsername = authService.getSession()?.username ?? '';
    return createPendingMessage(
      conversation.id,
      senderUsername,
      content,
      replyTo,
    );
  }

  public async sendDirectMessage(to: string, content: string): Promise<void> {
    await authService.ensureAuthenticated();
    await websocketService.sendOneWay(SOCKET_EVENTS.SEND_CHAT, {
      type: SEND_CHAT_TYPE_PEOPLE,
      to,
      mes: encodeMessageForServer(content),
    });
  }

  public resolveIncomingChat(
    response: SocketResponse,
    conversations: Conversation[],
  ): IncomingChat | null {
    if (
      response.event !== SOCKET_EVENTS.SEND_CHAT ||
      response.status !== SOCKET_STATUS.SUCCESS ||
      !isBroadcastMessagePayload(response.data)
    ) {
      return null;
    }

    const payload = response.data;
    const isRoom = payload.type === ROOM_TYPE;
    const knownConversation = conversations.find((conversation) =>
      isRoom
        ? conversation.type === 'group' && conversation.name === payload.to
        : conversation.type === 'direct' &&
          (conversation.name === payload.name ||
            conversation.name === payload.to),
    );

    if (knownConversation !== undefined) {
      return {
        message: mapPayloadToMessage(payload, knownConversation.id),
        conversation: knownConversation,
        isKnownConversation: true,
      };
    }

    const currentUsername = authService.getSession()?.username ?? '';
    const newConversation = createConversationFromBroadcast(
      payload,
      currentUsername,
    );
    return {
      message: mapPayloadToMessage(payload, newConversation.id),
      conversation: newConversation,
      isKnownConversation: false,
    };
  }

  private extractMessages(
    chatHistoryResponse: ChatMessage[] | RoomInfo,
  ): ChatMessage[] {
    if (Array.isArray(chatHistoryResponse)) {
      return chatHistoryResponse.filter(isChatMessagePayload);
    }

    return chatHistoryResponse.chatData.filter(isChatMessagePayload);
  }

  private extractMembers(
    chatHistoryResponse: ChatMessage[] | RoomInfo,
  ): User[] {
    if (Array.isArray(chatHistoryResponse)) {
      return [];
    }

    const members = chatHistoryResponse.userList
      .filter(isRoomMemberPayload)
      .map(mapRoomMemberPayloadToUser);

    const ownerName = chatHistoryResponse.own;
    const hasOwner = members.some((member) => member.fullName === ownerName);
    if (ownerName !== undefined && ownerName !== '' && !hasOwner) {
      members.unshift(createPlaceholderUser(ownerName));
    }

    return members;
  }
}

export const chatService = new ChatService();
