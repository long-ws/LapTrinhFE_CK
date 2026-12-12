import { ArrowLeft, Settings, Users } from 'lucide-react';
import type { Conversation } from '../../types/conversation.types';
import { useUserOnlineStatus } from '../../hooks/useUserOnlineStatus';

export interface ChatHeaderProps {
  conversation?: Conversation;
  onOpenDetail?: () => void;
  onBack?: () => void;
}

const ChatHeader = ({ conversation, onOpenDetail, onBack }: ChatHeaderProps) => {
  const isUserOnline = useUserOnlineStatus(conversation?.name);

  if (conversation === undefined) {
    return null;
  }

  const isRoom = conversation.type === 'group';

  let displayName = conversation.name;
  if (displayName === undefined) {
    displayName = isRoom ? 'Phòng chat' : 'Cuộc hội thoại';
  }

  const avatarClassName = isRoom ? 'chat-avatar room-avatar' : 'chat-avatar';
  const avatarText = isRoom ? '#' : displayName.charAt(0);
  const memberCount = conversation.participants.length;
  const isPeerOnline = !isRoom && isUserOnline;

  const handleOpenDetail = () => {
    if (onOpenDetail !== undefined) {
      onOpenDetail();
    }
  };

  const handleBack = () => {
    if (onBack !== undefined) {
      onBack();
    }
  };

  return (
    <header className="chat-header">
      {onBack !== undefined && (
        <button
          type="button"
          className="chat-back-button"
          onClick={handleBack}
          title="Quay lại danh sách"
          aria-label="Quay lại danh sách hội thoại"
        >
          <ArrowLeft size={24} />
        </button>
      )}
      <span className={avatarClassName}>{avatarText}</span>
      <div className="chat-title">
        <span className="chat-name">{displayName}</span>
        {isRoom && (
          <span className="chat-members">
            <Users size={12} />
            {memberCount} thành viên
          </span>
        )}
        {!isRoom && (
          <span className="chat-status">
            <span className={isPeerOnline ? 'status-dot' : 'status-dot status-dot-offline'} />
            {isPeerOnline ? 'Đang hoạt động' : 'Không hoạt động'}
          </span>
        )}
      </div>
      <button
        type="button"
        className="chat-settings-button"
        onClick={handleOpenDetail}
        title="Quản lý đoạn chat"
      >
        <Settings size={26} />
      </button>
    </header>
  );
};

export default ChatHeader;
