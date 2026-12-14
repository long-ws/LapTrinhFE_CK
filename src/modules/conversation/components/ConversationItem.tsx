import { Users } from 'lucide-react';
import type { Conversation } from '../types/conversation.types';
import { useUserOnlineStatus } from '../../presence/hooks/useUserOnlineStatus';
import {
  getConversationAvatarClassName,
  getConversationAvatarText,
  getConversationDisplayName,
} from '../utils/conversationDisplay';

interface ConversationItemProps {
  conversation: Conversation;
  onSelect: (id: string) => void;
  isActive?: boolean;
}

const ConversationItem = ({
  conversation,
  onSelect,
  isActive,
}: ConversationItemProps) => {
  const isRoom = conversation.type === 'group';
  const isContactOnline = useUserOnlineStatus(
    isRoom ? undefined : conversation.name,
  );
  const conversationItemClassName = isActive
    ? 'conversation-item active'
    : 'conversation-item';
  const displayName = getConversationDisplayName(conversation);
  const avatarClassName = getConversationAvatarClassName(
    conversation,
    'conversation-avatar',
  );
  const avatarText = getConversationAvatarText(conversation);
  const isOnline = !isRoom && isContactOnline;

  return (
    <div
      className={conversationItemClassName}
      role="button"
      tabIndex={0}
      onClick={() => onSelect(conversation.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(conversation.id);
        }
      }}
    >
      <span className="conversation-avatar-wrapper">
        <span className={avatarClassName}>{avatarText}</span>
        {!isRoom && (
          <span
            className={
              isOnline
                ? 'avatar-status-dot'
                : 'avatar-status-dot avatar-status-dot-offline'
            }
            title={isOnline ? 'Đang hoạt động' : 'Không hoạt động'}
          />
        )}
      </span>
      <div className="conversation-info">
        <div className="conversation-name-row">
          <span className="conversation-name">{displayName}</span>
          {isRoom && (
            <span className="conversation-members" title="Phòng chat">
              <Users size={12} />
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConversationItem;
