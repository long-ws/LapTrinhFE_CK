import type { Message } from '../types/message.types';
import { DateTimeHelper } from '../../../shared/utils/datetime';
import { getAvatarTone } from '../../../shared/utils/avatar';
import { isImageMessageContent } from '../utils/imageAttachment';

interface MessageItemProps {
  message: Message;
  isOwnMessage: boolean;
}

const MessageItem = ({ message, isOwnMessage }: MessageItemProps) => {
  const rowClassName = isOwnMessage
    ? 'message-row message-row-own'
    : 'message-row';
  const avatarText = message.senderId.trim().charAt(0).toUpperCase() || '?';

  return (
    <div className={rowClassName}>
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
        </div>
        <span className="message-time">
          {DateTimeHelper.from(message.createdAt).formatMessage()}
        </span>
      </div>
    </div>
  );
};

export default MessageItem;
