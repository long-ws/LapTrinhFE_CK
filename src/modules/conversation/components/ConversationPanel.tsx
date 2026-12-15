import { LogIn, MessageSquarePlus, Plus } from 'lucide-react';
import type { Conversation } from '../types/conversation.types';
import SearchInput from './SearchInput';
import ConversationList from './ConversationList';

interface ConversationPanelProps {
  conversations: Conversation[];
  activeConversationId?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  isLoading: boolean;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onCreateRoom: () => void;
  onJoinRoom: () => void;
}

const ConversationPanel = ({
  conversations,
  activeConversationId,
  searchValue,
  onSearchChange,
  isLoading,
  onSelectConversation,
  onNewChat,
  onCreateRoom,
  onJoinRoom,
}: ConversationPanelProps) => {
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
        />
      )}
    </aside>
  );
};

export default ConversationPanel;
