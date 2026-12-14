import type { Conversation } from '../types/conversation.types';
import { getAvatarTone } from '../../../shared/utils/avatar';

const ROOM_DISPLAY_NAME = 'Phòng chat';
const DIRECT_DISPLAY_NAME = 'Cuộc hội thoại';

export function getConversationDisplayName(conversation: Conversation): string {
  if (conversation.name !== undefined) {
    return conversation.name;
  }
  return conversation.type === 'group'
    ? ROOM_DISPLAY_NAME
    : DIRECT_DISPLAY_NAME;
}

export function getConversationAvatarText(conversation: Conversation): string {
  if (conversation.type === 'group') {
    return '#';
  }
  const displayName = getConversationDisplayName(conversation);
  return displayName.trim().charAt(0).toUpperCase() || '?';
}

export function getConversationAvatarClassName(
  conversation: Conversation,
  baseClassName: string,
): string {
  if (conversation.type === 'group') {
    return `${baseClassName} room-avatar`;
  }
  return `${baseClassName} ${getAvatarTone(getConversationDisplayName(conversation))}`;
}
