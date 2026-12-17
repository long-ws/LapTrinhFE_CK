import { useState } from 'react';
import { LogOut, Users, X } from 'lucide-react';
import type { Conversation } from '../../conversation/types/conversation.types';
import type { User } from '../../../shared/types/user.types';
import { useUserOnlineStatus } from '../../presence/hooks/useUserOnlineStatus';
import { getAvatarTone } from '../../../shared/utils/avatar';
import {
  getConversationAvatarClassName,
  getConversationAvatarText,
  getConversationDisplayName,
} from '../../conversation/utils/conversationDisplay';

interface ChatDetailPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onLeaveRoom: (id: string, name: string) => void;
  onSelectMember: (username: string) => void;
  currentUsername: string;
  conversation?: Conversation;
}

interface MemberItemProps {
  user: User;
  isCurrentUser: boolean;
  onSelect: (username: string) => void;
}

const MemberItem = ({ user, isCurrentUser, onSelect }: MemberItemProps) => {
  const isOnline = useUserOnlineStatus(user.fullName);
  const avatarText = user.fullName.trim().charAt(0).toUpperCase() || '?';

  return (
    <button
      type="button"
      className="member-item"
      disabled={isCurrentUser}
      onClick={() => onSelect(user.fullName)}
      title={isCurrentUser ? 'Đây là tài khoản của bạn' : `Nhắn tin riêng với ${user.fullName}`}
    >
      <span className={`member-avatar ${getAvatarTone(user.fullName)}`}>
        {avatarText}
      </span>
      <span className="member-name">{user.fullName}</span>
      {isCurrentUser && <span className="member-self-label">Bạn</span>}
      <span
        className={isOnline ? 'status-dot' : 'status-dot status-dot-offline'}
        title={isOnline ? 'Đang hoạt động' : 'Không hoạt động'}
      />
    </button>
  );
};

const ChatDetailPanel = ({
  isOpen,
  onClose,
  onLeaveRoom,
  onSelectMember,
  currentUsername,
  conversation,
}: ChatDetailPanelProps) => {
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);

  if (
    !isOpen ||
    conversation === undefined ||
    conversation.type !== 'group'
  ) {
    return null;
  }

  const memberCount = conversation.participants.length;
  const roomName = conversation.name;
  const displayName = getConversationDisplayName(conversation);
  const avatarClassName = getConversationAvatarClassName(
    conversation,
    'chat-avatar',
  );
  const avatarText = getConversationAvatarText(conversation);

  const handleClose = () => {
    setIsLeaveConfirmOpen(false);
    onClose();
  };

  const handleConfirmLeave = () => {
    if (roomName !== undefined) {
      onLeaveRoom(conversation.id, roomName);
    }
    setIsLeaveConfirmOpen(false);
  };

  const handleSelectMember = (username: string) => {
    onClose();
    onSelectMember(username);
  };

  return (
    <>
      <div className="modal-overlay" onClick={handleClose}>
        <div
          className="modal-card"
          role="dialog"
          aria-modal="true"
          aria-labelledby="chat-detail-title"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-header">
            <h2 className="modal-title" id="chat-detail-title">
              Quản lý đoạn chat
            </h2>
            <button
              type="button"
              className="modal-close-button"
              onClick={handleClose}
              title="Đóng"
            >
              <X size={18} />
            </button>
          </div>

          <div className="modal-body">
            <div className="detail-summary">
              <span className={avatarClassName}>{avatarText}</span>
              <div className="chat-title">
                <span className="chat-name">{displayName}</span>
                {memberCount > 0 && (
                  <span className="chat-members">
                    <Users size={12} />
                    {memberCount} thành viên
                  </span>
                )}
              </div>
            </div>

            <div className="form-field">
              <span className="form-label">
                Thành viên{memberCount > 0 ? ` (${memberCount})` : ''}
              </span>
              {memberCount > 0 && (
                <span className="member-hint">
                  Chọn một thành viên để mở cuộc trò chuyện riêng.
                </span>
              )}
              <div className="member-list">
                {memberCount > 0 ? (
                  conversation.participants.map((user) => (
                    <MemberItem
                      key={user.id}
                      user={user}
                      isCurrentUser={user.fullName === currentUsername}
                      onSelect={handleSelectMember}
                    />
                  ))
                ) : (
                  <div className="member-empty">Đang tải thành viên...</div>
                )}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="modal-button modal-button-danger"
              onClick={() => setIsLeaveConfirmOpen(true)}
              title="Rời khỏi phòng"
            >
              <LogOut size={16} />
              Rời phòng
            </button>
            <button
              type="button"
              className="modal-button modal-button-secondary"
              onClick={handleClose}
            >
              Đóng
            </button>
          </div>
        </div>
      </div>

      {isLeaveConfirmOpen && (
        <div
          className="modal-overlay"
          onClick={() => setIsLeaveConfirmOpen(false)}
        >
          <div
            className="modal-card confirm-card"
            role="dialog"
            aria-modal="true"
            aria-label="Xác nhận rời phòng"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="confirm-text">
              Rời khỏi phòng này? Bạn sẽ không còn nhận tin nhắn của phòng.
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="modal-button modal-button-danger"
                onClick={handleConfirmLeave}
              >
                <LogOut size={16} />
                Rời phòng
              </button>
              <button
                type="button"
                className="modal-button modal-button-secondary"
                onClick={() => setIsLeaveConfirmOpen(false)}
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatDetailPanel;
