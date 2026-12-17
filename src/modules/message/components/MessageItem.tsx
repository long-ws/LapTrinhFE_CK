import { Reply, Trash2 } from 'lucide-react';
import type { Message } from '../types/message.types';
import { DateTimeHelper } from '../../../shared/utils/datetime';
import { getAvatarTone } from '../../../shared/utils/avatar';
import { isImageMessageContent } from '../utils/imageAttachment';

interface MessageItemProps {
  message: Message;
  isOwnMessage: boolean;
  onDeleteForMe: (message: Message) => void;
  onReply: (message: Message) => void;
}

const MessageItem = ({
  message,
  isOwnMessage,
  onDeleteForMe,
  onReply,
}: MessageItemProps) => {
  const rowClassName = isOwnMessage
    ? 'message-row message-row-own'
    : 'message-row';
  const avatarText = message.senderId.trim().charAt(0).toUpperCase() || '?';

  return (
    <div className={rowClassName} id={`chat-message-${encodeURIComponent(message.id)}`}>
      <div className="message-body">
        {!isOwnMessage && (
          <span className="message-sender">{message.senderId}</span>
        )}
        <div className="message-line">
          {!isOwnMessage && (
            <span className={`message-avatar ${getAvatarTone(message.senderId)}`}>
              {avatarText}
            </span>
          )}
          <div className="message-bubble">
            {message.replyTo !== undefined && (
              <div className="message-reply-quote">
                <strong>↪ @{message.replyTo.senderId}</strong>
                <span>{message.replyTo.content}</span>
              </div>
            )}
            {isImageMessageContent(message.content) ? (
              <img
                className="message-image"
                src={message.content}
                alt="Ảnh đính kèm"
              />
            ) : (
              <span className="message-content">{message.content}</span>
            )}
          </div>
          <button
            type="button"
            className="message-reply-button"
            title="Trả lời tin nhắn"
            aria-label="Trả lời tin nhắn"
            onClick={() => onReply(message)}
          >
            <Reply size={15} />
          </button>
          <button
            type="button"
            className="message-delete-button"
            title="Xóa tin nhắn ở phía tôi"
            aria-label="Xóa tin nhắn ở phía tôi"
            onClick={() => {
              const confirmed = window.confirm(
                'Xóa tin nhắn này khỏi lịch sử trên tài khoản của bạn? Người khác vẫn có thể nhìn thấy tin nhắn.',
              );
              if (confirmed) onDeleteForMe(message);
            }}
          >
            <Trash2 size={15} />
          </button>
        </div>
        <span className="message-time">
          {DateTimeHelper.from(message.createdAt).formatMessage()}
        </span>
      </div>
    </div>
  );
};

export default MessageItem;
