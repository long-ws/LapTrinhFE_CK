import { useEffect, useRef } from 'react';
import type { Message } from '../types/message.types';
import MessageItem from './MessageItem';

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
  isLoading: boolean;
  hasOlderMessages: boolean;
  isLoadingOlderMessages: boolean;
  onLoadOlderMessages: () => void;
  onDeleteMessageForMe: (message: Message) => void;
  onReplyMessage: (message: Message) => void;
}

const AUTO_SCROLL_THRESHOLD_PX = 100;

const MessageList = ({
  messages,
  currentUserId,
  isLoading,
  hasOlderMessages,
  isLoadingOlderMessages,
  onLoadOlderMessages,
  onDeleteMessageForMe,
  onReplyMessage,
}: MessageListProps) => {
  const listRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const previousFirstMessageIdRef = useRef<string | null>(null);
  const previousLastMessageIdRef = useRef<string | null>(null);
  const previousScrollHeightRef = useRef(0);
  const isNearBottomRef = useRef(true);

  const firstMessageId = messages.length === 0 ? null : messages[0].id;
  const lastMessageId =
    messages.length === 0 ? null : messages[messages.length - 1].id;

  const handleScroll = () => {
    const list = listRef.current;
    if (list === null) {
      return;
    }
    isNearBottomRef.current =
      list.scrollHeight - list.scrollTop - list.clientHeight <=
      AUTO_SCROLL_THRESHOLD_PX;
  };

  useEffect(() => {
    const list = listRef.current;
    const hasAppendedMessage =
      lastMessageId !== previousLastMessageIdRef.current;
    const hasPrependedMessages =
      firstMessageId !== previousFirstMessageIdRef.current;

    if (hasAppendedMessage) {
      if (isNearBottomRef.current && bottomRef.current !== null) {
        bottomRef.current.scrollIntoView({ block: 'end' });
      }
    } else if (hasPrependedMessages && list !== null) {
      list.scrollTop += list.scrollHeight - previousScrollHeightRef.current;
    }

    previousFirstMessageIdRef.current = firstMessageId;
    previousLastMessageIdRef.current = lastMessageId;
    if (list !== null) {
      previousScrollHeightRef.current = list.scrollHeight;
    }
  }, [firstMessageId, lastMessageId]);

  if (messages.length === 0) {
    return (
      <div className="message-empty">
        {isLoading ? 'Đang tải tin nhắn...' : 'Chưa có tin nhắn nào'}
      </div>
    );
  }

  return (
    <div className="message-list" ref={listRef} onScroll={handleScroll}>
      {hasOlderMessages && (
        <button
          type="button"
          className="message-load-more"
          onClick={onLoadOlderMessages}
          disabled={isLoadingOlderMessages}
        >
          {isLoadingOlderMessages
            ? 'Đang tải tin cũ hơn...'
            : 'Tải tin nhắn cũ hơn'}
        </button>
      )}
      {messages.map((message) => (
        <MessageItem
          key={message.id}
          message={message}
          isOwnMessage={message.senderId === currentUserId}
          onDeleteForMe={onDeleteMessageForMe}
          onReply={onReplyMessage}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
