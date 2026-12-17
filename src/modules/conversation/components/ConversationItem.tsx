import { useEffect, useRef, useState } from 'react';
import { EyeOff, Settings, Trash2, Users } from 'lucide-react';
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
  onHide: (id: string) => void;
  onDelete: (id: string) => void;
  isActive?: boolean;
}

const ConversationItem = ({
  conversation,
  onSelect,
  onHide,
  onDelete,
  isActive,
}: ConversationItemProps) => {
  const isRoom = conversation.type === 'group';
  const isContactOnline = useUserOnlineStatus(
    isRoom ? undefined : conversation.name,
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMenuUpward, setIsMenuUpward] = useState(false);
  const actionsRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        actionsRef.current !== null &&
        !actionsRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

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
        if (event.target !== event.currentTarget) {
          return;
        }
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
      <span
        className={
          isMenuOpen
            ? 'conversation-actions conversation-actions-open'
            : 'conversation-actions'
        }
        ref={actionsRef}
      >
        <button
          type="button"
          className="conversation-action-button"
          title="Tùy chọn đoạn chat"
          aria-label="Tùy chọn đoạn chat"
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          onClick={(event) => {
            event.stopPropagation();
            if (!isMenuOpen && actionsRef.current !== null) {
              const actionsRect = actionsRef.current.getBoundingClientRect();
              setIsMenuUpward(window.innerHeight - actionsRect.bottom < 120);
            }
            setIsMenuOpen((current) => !current);
          }}
        >
          <Settings size={17} />
        </button>
        {isMenuOpen && (
          <div
            className={
              isMenuUpward
                ? 'conversation-menu conversation-menu-up'
                : 'conversation-menu'
            }
            role="menu"
          >
            <button
              type="button"
              className="conversation-menu-item"
              role="menuitem"
              onClick={(event) => {
                event.stopPropagation();
                setIsMenuOpen(false);
                onHide(conversation.id);
              }}
            >
              <EyeOff size={15} />
              <span>Ẩn đoạn chat</span>
            </button>
            <button
              type="button"
              className="conversation-menu-item conversation-menu-item-danger"
              role="menuitem"
              onClick={(event) => {
                event.stopPropagation();
                setIsMenuOpen(false);
                onDelete(conversation.id);
              }}
            >
              <Trash2 size={15} />
              <span>Xóa đoạn chat</span>
            </button>
          </div>
        )}
      </span>
    </div>
  );
};

export default ConversationItem;
