import { ROOM_TYPE, SEND_CHAT_TYPE_PEOPLE, SEND_CHAT_TYPE_ROOM } from '../constants/app.constants';
import { SOCKET_EVENTS } from '../constants/socket.constants';
import {
  createConversationFromBroadcast,
  isRoomMemberPayload,
  mapRoomMemberPayloadToUser,
} from '../mappers/conversationMapper';
import {
  createPendingMessage,
  isBroadcastMessagePayload,
  isChatMessagePayload,
  mapPayloadToMessage,
} from '../mappers/messageMapper';
import type { Conversation } from '../types/conversation.types';
import type { ChatMessage, Message } from '../types/message.types';
import type { RoomMember } from '../types/room.types';
import type { SocketResponse } from '../types/socket.types';
import type { User } from '../types/user.types';
import { ensureAuthenticated, getAuthSession } from './authService';
import { roomService } from './roomService';
import { sendSocket, sendSocketOneWay } from './websocketService';

interface RoomHistoryResponse {
  user?: RoomMember[];
  userList?: RoomMember[];
  chatData?: ChatMessage[];
  chatMess?: ChatMessage[];
}

export interface ConversationMessages {
  messages: Message[];
  members: User[];
}

export interface IncomingChat {
  message: Message;
  conversation: Conversation;
  isKnownConversation: boolean;
}

class ChatService {
  public async loadMessages(
    conversation: Conversation,
    page: number = 1,
  ): Promise<ConversationMessages> {
    await ensureAuthenticated();
    if (conversation.name === undefined) {
      return { messages: [], members: [] };
    }

    const isRoom = conversation.type === 'group';
    const event = isRoom ? SOCKET_EVENTS.GET_ROOM_CHAT_MES : SOCKET_EVENTS.GET_PEOPLE_CHAT_MES;
    const requestData = { name: conversation.name, page };
    let responseData: ChatMessage[] | RoomHistoryResponse;
    try {
      responseData = await sendSocket<ChatMessage[] | RoomHistoryResponse>(event, requestData);
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message.toLowerCase() : '';
      const isNotMember = isRoom && (
        reason.includes('not in this room')
        || reason.includes('not in room')
        || reason.includes('not a member')
      );
      if (!isNotMember) throw error;

      await roomService.joinRoom(conversation.name);
      responseData = await sendSocket<ChatMessage[] | RoomHistoryResponse>(event, requestData);
    }

    return {
      messages: this.extractMessages(responseData)
        .map((rawMessage) => mapPayloadToMessage(rawMessage, conversation.id)),
      members: this.extractMembers(responseData),
    };
  }

  public async sendMessage(conversation: Conversation, content: string): Promise<Message> {
    await ensureAuthenticated();
    if (conversation.name === undefined) {
      throw new Error('Cuộc trò chuyện chưa có tên hợp lệ.');
    }

    const chatType = conversation.type === 'group' ? SEND_CHAT_TYPE_ROOM : SEND_CHAT_TYPE_PEOPLE;
    await sendSocketOneWay(SOCKET_EVENTS.SEND_CHAT, {
      type: chatType,
      to: conversation.name,
      mes: content,
    });

    const senderUsername = getAuthSession()?.username ?? '';
    return createPendingMessage(conversation.id, senderUsername, content);
  }

  public resolveIncomingChat(
    response: SocketResponse,
    conversations: Conversation[],
  ): IncomingChat | null {
    if (response.event !== SOCKET_EVENTS.SEND_CHAT
      || response.status !== 'success'
      || !isBroadcastMessagePayload(response.data)) {
      return null;
    }

    const payload = response.data;
    const isRoom = payload.type === ROOM_TYPE;
    const knownConversation = conversations.find((conversation) => (isRoom
      ? conversation.type === 'group' && conversation.name === payload.to
      : conversation.type === 'direct'
        && (conversation.name === payload.name || conversation.name === payload.to)));

    if (knownConversation !== undefined) {
      return {
        message: mapPayloadToMessage(payload, knownConversation.id),
        conversation: knownConversation,
        isKnownConversation: true,
      };
    }

    const currentUsername = getAuthSession()?.username ?? '';
    const newConversation = createConversationFromBroadcast(payload, currentUsername);
    return {
      message: mapPayloadToMessage(payload, newConversation.id),
      conversation: newConversation,
      isKnownConversation: false,
    };
  }

  private extractMessages(responseData: ChatMessage[] | RoomHistoryResponse): ChatMessage[] {
    if (Array.isArray(responseData)) {
      return responseData.filter(isChatMessagePayload);
    }

    const roomHistory = responseData as RoomHistoryResponse;
    return (roomHistory.chatData ?? roomHistory.chatMess ?? []).filter(isChatMessagePayload);
  }

  private extractMembers(responseData: ChatMessage[] | RoomHistoryResponse): User[] {
    if (Array.isArray(responseData)) {
      return [];
    }

    const roomHistory = responseData as RoomHistoryResponse;
    return (roomHistory.userList ?? roomHistory.user ?? [])
      .filter(isRoomMemberPayload)
      .map(mapRoomMemberPayloadToUser);
  }
}

export const chatService = new ChatService();
