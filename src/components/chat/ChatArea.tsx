import type { Conversation, Message } from '../../types';
import ErrorMessage from '../common/ErrorMessage';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

export interface ChatAreaProps {
  conversation: Conversation | null;
  messages: Message[];
  currentUserId: string;
  senderNames: Record<string, string>;
  isLoadingMessages: boolean;
  hasOlderMessages: boolean;
  isLoadingOlderMessages: boolean;
  messageError: string;
  onLoadOlderMessages: () => void;
  onSendMessage: (content: string) => void;
  onOpenDetail: () => void;
  onBack?: () => void;
}

const ChatArea = ({
  conversation,
  messages,
  currentUserId,
  senderNames,
  isLoadingMessages,
  hasOlderMessages,
  isLoadingOlderMessages,
  messageError,
  onLoadOlderMessages,
  onSendMessage,
  onOpenDetail,
  onBack,
}: ChatAreaProps) => (
  <section className="chat-area">
    {conversation !== null ? (
      <>
        <ChatHeader conversation={conversation} onOpenDetail={onOpenDetail} onBack={onBack} />
        <MessageList
          messages={messages}
          currentUserId={currentUserId}
          senderNames={senderNames}
          isLoading={isLoadingMessages}
          hasOlderMessages={hasOlderMessages}
          isLoadingOlderMessages={isLoadingOlderMessages}
          onLoadOlderMessages={onLoadOlderMessages}
        />
        {messageError && <ErrorMessage message={messageError} />}
        <MessageInput onSendMessage={onSendMessage} />
      </>
    ) : (
      <div className="chat-placeholder">Chọn một cuộc hội thoại để bắt đầu</div>
    )}
  </section>
);

export default ChatArea;
