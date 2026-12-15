import { ArrowLeft, Settings, Users } from 'lucide-react';
import type { Conversation } from '../../conversation/types/conversation.types';
import { useUserOnlineStatus } from '../../presence/hooks/useUserOnlineStatus';
import {
  getConversationAvatarClassName,
  getConversationAvatarText,
  getConversationDisplayName,
} from '../../conversation/utils/conversationDisplay';

interface ChatHeaderProps {
  conversation: Conversation;
  onOpenDetail: () => void;
  onBack?: () => void;
}

const ChatHeader = ({
  conversation,
  onOpenDetail,
  onBack,
}: ChatHeaderProps) => {
  const isRoom = conversation.type === 'group';
  const isContactOnline = useUserOnlineStatus(
    isRoom ? undefined : conversation.name,
  );
  const displayName = getConversationDisplayName(conversation);
  const avatarClassName = getConversationAvatarClassName(
    conversation,
    'chat-avatar',
  );
  const avatarText = getConversationAvatarText(conversation);
  const memberCount = conversation.participants.length;
  const isPeerOnline = !isRoom && isContactOnline;

  return (
    <header className="chat-header">
      {onBack !== undefined && (
        <button
          type="button"
          className="chat-back-button"
          onClick={onBack}
          title="Quay lại danh sách"
          aria-label="Quay lại danh sách hội thoại"
        >
          <ArrowLeft size={24} />
        </button>
      )}
      <span className={avatarClassName}>{avatarText}</span>
      <div className="chat-title">
        <span className="chat-name">{displayName}</span>
        {isRoom && memberCount > 0 && (
          <span className="chat-members">
            <Users size={12} />
            {memberCount} thành viên
          </span>
        )}
        {!isRoom && (
          <span className="chat-status">
            <span
              className={
                isPeerOnline ? 'status-dot' : 'status-dot status-dot-offline'
              }
            />
            {isPeerOnline ? 'Đang hoạt động' : 'Không hoạt động'}
          </span>
        )}
      </div>
      {isRoom && (
        <button
          type="button"
          className="chat-settings-button"
          onClick={onOpenDetail}
          title="Quản lý đoạn chat"
        >
          <Settings size={20} />
        </button>
      )}
    </header>
  );
};

export default ChatHeader;
