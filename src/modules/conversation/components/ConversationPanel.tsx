import { useState } from 'react';
import { EyeOff, LogIn, MessageSquarePlus, Plus } from 'lucide-react';
import type { Conversation } from '../types/conversation.types';
import { getConversationDisplayName } from '../utils/conversationDisplay';
import SearchInput from './SearchInput';
import ConversationList from './ConversationList';

interface ConversationPanelProps {
  conversations: Conversation[];
  hiddenConversations: Conversation[];
  activeConversationId?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  isLoading: boolean;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onCreateRoom: () => void;
  onJoinRoom: () => void;
  onHideConversation: (id: string) => void;
  onUnhideConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
}

const ConversationPanel = ({
  conversations,
  hiddenConversations,
  activeConversationId,
  searchValue,
  onSearchChange,
  isLoading,
  onSelectConversation,
  onNewChat,
  onCreateRoom,
  onJoinRoom,
  onHideConversation,
  onUnhideConversation,
  onDeleteConversation,
}: ConversationPanelProps) => {
  const [isHiddenListOpen, setIsHiddenListOpen] = useState(false);
  const emptyMessage =
    searchValue.trim() === ''
      ? undefined
      : 'Không tìm thấy cuộc trò chuyện phù hợp.';

  return (
    <aside className="conversation-panel">
      <div className="conversation-toolbar">
        <SearchInput
          className="conversation-search"
          placeholder="Tìm kiếm cuộc trò chuyện"
          value={searchValue}
          onChange={onSearchChange}
        />
        <button
          type="button"
          className="create-room-button"
          onClick={onNewChat}
          title="Chat với người dùng"
        >
          <MessageSquarePlus size={24} />
        </button>
        <button
          type="button"
          className="create-room-button"
          onClick={onCreateRoom}
          title="Tạo phòng chat"
        >
          <Plus size={24} />
        </button>
        <button
          type="button"
          className="create-room-button"
          onClick={onJoinRoom}
          title="Tham gia phòng chat"
        >
          <LogIn size={24} />
        </button>
      </div>
      {isLoading ? (
        <div className="conversation-empty">Đang tải hội thoại...</div>
      ) : (
        <ConversationList
          conversations={conversations}
          activeId={activeConversationId}
          emptyMessage={emptyMessage}
          onSelectConversation={onSelectConversation}
          onHideConversation={onHideConversation}
          onDeleteConversation={onDeleteConversation}
        />
      )}
      {hiddenConversations.length > 0 && (
        <div className="hidden-conversations">
          <button
            type="button"
            className="hidden-conversations-toggle"
            onClick={() => setIsHiddenListOpen((current) => !current)}
          >
            <EyeOff size={15} />
            <span>Đoạn chat đã ẩn ({hiddenConversations.length})</span>
          </button>
          {isHiddenListOpen && (
            <div className="hidden-conversations-list">
              {hiddenConversations.map((conversation) => (
                <div className="hidden-conversation-item" key={conversation.id}>
                  <span className="hidden-conversation-name">
                    {getConversationDisplayName(conversation)}
                  </span>
                  <button
                    type="button"
                    className="hidden-conversation-restore"
                    onClick={() => onUnhideConversation(conversation.id)}
                  >
                    Bỏ ẩn
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </aside>
  );
};

export default ConversationPanel;
