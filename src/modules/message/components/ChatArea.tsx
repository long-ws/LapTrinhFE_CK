import { useEffect, useState } from 'react';
import type { Conversation } from '../../conversation/types/conversation.types';
import type { Message, MessageReply } from '../types/message.types';
import { isImageMessageContent } from '../utils/imageAttachment';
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
  onSendMessage: (content: string, replyTo?: MessageReply) => void;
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
}: ChatAreaProps) => {
  const [replyTo, setReplyTo] = useState<MessageReply | null>(null);

  useEffect(() => {
    setReplyTo(null);
  }, [conversation?.id]);

  const handleReply = (message: Message) => {
    const quotedContent = isImageMessageContent(message.content)
      ? 'Ảnh đính kèm'
      : message.content.replace(/\s+/g, ' ').trim().slice(0, 160) || 'Tin nhắn';
    setReplyTo({ senderId: message.senderId, content: quotedContent });
  };

  return (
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
            onReplyMessage={handleReply}
          />
          <MessageInput
            key={conversation.id}
            onSendMessage={onSendMessage}
            replyTo={replyTo}
            onCancelReply={() => setReplyTo(null)}
          />
        </>
      ) : (
        <div className="chat-placeholder">Chọn một cuộc hội thoại để bắt đầu</div>
      )}
    </section>
  );
};

export default ChatArea;
