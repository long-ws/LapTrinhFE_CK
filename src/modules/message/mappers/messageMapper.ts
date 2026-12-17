import {
  PEOPLE_TYPE,
  ROOM_TYPE,
} from '../../../shared/constants/app.constants';
import type { ChatMessage, Message, MessageReply } from '../types/message.types';
import { DateTimeHelper } from '../../../shared/utils/datetime';
import { decodeMessageWithReply } from '../utils/messageCodec';

export type ChatMessagePayload = Omit<ChatMessage, 'id' | 'createAt'> & {
  id?: number | string;
  createAt?: string;
};

export function isChatMessagePayload(value: unknown): value is ChatMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const payload = value as Partial<ChatMessage>;
  return (
    (typeof payload.id === 'number' || typeof payload.id === 'string') &&
    typeof payload.name === 'string' &&
    typeof payload.to === 'string' &&
    typeof payload.mes === 'string' &&
    typeof payload.createAt === 'string' &&
    (payload.type === ROOM_TYPE || payload.type === PEOPLE_TYPE)
  );
}

export function isBroadcastMessagePayload(
  value: unknown,
): value is ChatMessagePayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const payload = value as Partial<ChatMessagePayload>;
  return (
    typeof payload.name === 'string' &&
    typeof payload.to === 'string' &&
    typeof payload.mes === 'string' &&
    (payload.type === ROOM_TYPE || payload.type === PEOPLE_TYPE)
  );
}

export function mapPayloadToMessage(
  payload: ChatMessagePayload,
  conversationId: string,
): Message {
  const createdAt = payload.createAt ?? DateTimeHelper.now().toIsoString();
  const decodedMessage = decodeMessageWithReply(payload.mes);

  return {
    id: String(payload.id ?? `${payload.name}-${createdAt}-${payload.mes}`),
    conversationId,
    senderId: payload.name,
    content: decodedMessage.content,
    createdAt,
    ...(decodedMessage.replyTo === undefined
      ? {}
      : { replyTo: decodedMessage.replyTo }),
  };
}

export function createPendingMessage(
  conversationId: string,
  senderId: string,
  content: string,
  replyTo?: MessageReply,
): Message {
  return {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    conversationId,
    senderId,
    content,
    createdAt: DateTimeHelper.now().toIsoString(),
    ...(replyTo === undefined ? {} : { replyTo }),
  };
}
