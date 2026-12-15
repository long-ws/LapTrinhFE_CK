import type { Conversation } from '../types/conversation.types';
import ConversationItem from './ConversationItem';

interface ConversationListProps {
  conversations: Conversation[];
  onSelectConversation: (id: string) => void;
  activeId?: string;
  emptyMessage?: string;
}

const ConversationList = ({
  conversations,
  onSelectConversation,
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
        />
      ))}
    </div>
  );
};

export default ConversationList;
