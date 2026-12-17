import type { Conversation } from '../types/conversation.types';
import ConversationItem from './ConversationItem';

interface ConversationListProps {
  conversations: Conversation[];
  onSelectConversation: (id: string) => void;
  onHideConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  activeId?: string;
  emptyMessage?: string;
}

const ConversationList = ({
  conversations,
  onSelectConversation,
  onHideConversation,
  onDeleteConversation,
  activeId,
  emptyMessage,
}: ConversationListProps) => {
  if (conversations.length === 0) {
    return (
      <div className="conversation-empty">
        {emptyMessage ?? 'Chưa có cuộc hội thoại'}
      </div>
    );
  }

  return (
    <div className="conversation-list">
      {conversations.map((conversation) => (
        <ConversationItem
          key={conversation.id}
          conversation={conversation}
          isActive={conversation.id === activeId}
          onSelect={onSelectConversation}
          onHide={onHideConversation}
          onDelete={onDeleteConversation}
        />
      ))}
    </div>
  );
};

export default ConversationList;
