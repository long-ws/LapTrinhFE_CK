import type { Conversation } from '../../conversation/types/conversation.types';
import type { Message } from '../types/message.types';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

interface ChatAreaProps {
  conversation: Conversation | null;
  messages: Message[];
  currentUserId: string;
  isLoadingMessages: boolean;
  hasOlderMessages: boolean;
  isLoadingOlderMessages: boolean;
  onLoadOlderMessages: () => void;
  onDeleteMessageForMe: (message: Message) => void;
  onSendMessage: (content: string) => void;
  onOpenDetail: () => void;
  onBack?: () => void;
}

const ChatArea = ({
  conversation,
  messages,
  currentUserId,
  isLoadingMessages,
  hasOlderMessages,
  isLoadingOlderMessages,
  onLoadOlderMessages,
  onDeleteMessageForMe,
  onSendMessage,
  onOpenDetail,
  onBack,
}: ChatAreaProps) => (
  <section className="chat-area">
    {conversation !== null ? (
      <>
        <ChatHeader
          conversation={conversation}
          onOpenDetail={onOpenDetail}
          onBack={onBack}
        />
        <MessageList
          messages={messages}
          currentUserId={currentUserId}
          isLoading={isLoadingMessages}
          hasOlderMessages={hasOlderMessages}
          isLoadingOlderMessages={isLoadingOlderMessages}
          onLoadOlderMessages={onLoadOlderMessages}
          onDeleteMessageForMe={onDeleteMessageForMe}
        />
        <MessageInput key={conversation.id} onSendMessage={onSendMessage} />
      </>
    ) : (
      <div className="chat-placeholder">Chọn một cuộc hội thoại để bắt đầu</div>
    )}
  </section>
);

export default ChatArea;
