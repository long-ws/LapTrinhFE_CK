import { PEOPLE_TYPE, ROOM_TYPE } from '../../../shared/constants/app.constants';
import type {
  ChatListEntryRaw,
  Conversation,
} from '../types/conversation.types';
import type { RoomMember } from '../../room/types/room.types';
import type { User } from '../../../shared/types/user.types';
import { DateTimeHelper } from '../../../shared/utils/datetime';
import type { ChatMessagePayload } from '../../message/mappers/messageMapper';

export function isRoomMemberPayload(value: unknown): value is RoomMember {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const member = value as Partial<RoomMember>;
  return typeof member.id === 'number' && typeof member.name === 'string';
}

export function createPlaceholderUser(username: string): User {
  return {
    id: username,
    fullName: username,
  };
}

export function mapRoomMemberPayloadToUser(member: RoomMember): User {
  return createPlaceholderUser(member.name);
}

function mapChatListEntryToConversation(
  entry: ChatListEntryRaw,
): Conversation {
  const isRoom = entry.type === ROOM_TYPE;

  return {
    id: `${entry.type}:${entry.name}`,
    type: isRoom ? 'group' : 'direct',
    name: entry.name,
    participants: isRoom ? [] : [createPlaceholderUser(entry.name)],
    updatedAt: entry.actionTime,
  };
}

export function mapChatListToConversations(
  entries: ChatListEntryRaw[],
): Conversation[] {
  return entries
    .map(mapChatListEntryToConversation)
    .sort((first, second) =>
      DateTimeHelper.compareDescending(first.updatedAt, second.updatedAt),
    );
}

export function createDirectConversation(username: string): Conversation {
  return {
    id: `${PEOPLE_TYPE}:${username}`,
    type: 'direct',
    name: username,
    participants: [createPlaceholderUser(username)],
    updatedAt: DateTimeHelper.now().toIsoString(),
  };
}

export function createConversationFromBroadcast(
  payload: ChatMessagePayload,
  currentUsername: string,
): Conversation {
  const isRoom = payload.type === ROOM_TYPE;
  const partnerName = isRoom
    ? payload.to
    : payload.name === currentUsername
      ? payload.to
      : payload.name;

  return {
    id: `${payload.type}:${partnerName}`,
    type: isRoom ? 'group' : 'direct',
    name: partnerName,
    participants: isRoom ? [] : [createPlaceholderUser(partnerName)],
    updatedAt: payload.createAt ?? DateTimeHelper.now().toIsoString(),
  };
}
