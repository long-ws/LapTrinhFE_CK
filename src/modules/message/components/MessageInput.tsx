import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { Send } from 'lucide-react';
import { useConnectionStatus } from '../../../shared/hooks/useConnectionStatus';
import { CONNECTION_STATUS } from '../../../shared/constants/socket.constants';

interface MessageInputProps {
  onSendMessage: (content: string) => void;
}

const MessageInput = ({ onSendMessage }: MessageInputProps) => {
  const [value, setValue] = useState('');
  const connectionStatus = useConnectionStatus();
  const isDisconnected = connectionStatus !== CONNECTION_STATUS.CONNECTED;

  const handleSend = () => {
    const content = value.trim();
    if (content === '') {
      return;
    }
    onSendMessage(content);
    setValue('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="message-input">
      <textarea
        className="message-input-field"
        value={value}
        rows={1}
        placeholder={
          isDisconnected
            ? 'Đang kết nối lại máy chủ chat...'
            : 'Nhập tin nhắn...'
        }
        disabled={isDisconnected}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className="message-send-button"
        onClick={handleSend}
        disabled={isDisconnected || value.trim() === ''}
      >
        <Send size={18} />
      </button>
    </div>
  );
};

export default MessageInput;
