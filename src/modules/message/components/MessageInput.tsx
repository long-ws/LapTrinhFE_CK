import { useRef, useState } from 'react';
import type { ChangeEvent, ClipboardEvent, KeyboardEvent } from 'react';
import { ImagePlus, Send, Smile, X } from 'lucide-react';
import { useConnectionStatus } from '../../../shared/hooks/useConnectionStatus';
import { CONNECTION_STATUS } from '../../../shared/constants/socket.constants';
import { notify } from '../../../shared/notifications/notify';
import { CHAT_EMOJIS } from '../constants/emoji.constants';
import type { MessageReply } from '../types/message.types';
import { compressImageToDataUrl } from '../utils/imageAttachment';
import { uploadImageToCloudinary } from '../utils/imageUpload';

interface MessageInputProps {
  onSendMessage: (content: string, replyTo?: MessageReply) => void;
  replyTo: MessageReply | null;
  onCancelReply: () => void;
}

const MessageInput = ({
  onSendMessage,
  replyTo,
  onCancelReply,
}: MessageInputProps) => {
  const [value, setValue] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const connectionStatus = useConnectionStatus();
  const isDisconnected = connectionStatus !== CONNECTION_STATUS.CONNECTED;
  const isBusy = isProcessingImage || isUploadingImage;
  const canSend = pendingImage !== null || value.trim() !== '';

  const handleSend = async () => {
    if (isDisconnected || isBusy) {
      return;
    }
    if (pendingImage !== null) {
      setIsUploadingImage(true);
      try {
        const imageUrl = await uploadImageToCloudinary(pendingImage);
        onSendMessage(imageUrl, replyTo ?? undefined);
        if (replyTo !== null) onCancelReply();
        setPendingImage(null);
      } catch (error: unknown) {
        notify.error(
          error instanceof Error ? error.message : 'Không gửi được ảnh.',
        );
      } finally {
        setIsUploadingImage(false);
      }
      return;
    }
    const content = value.trim();
    if (content === '') {
      return;
    }
    onSendMessage(content, replyTo ?? undefined);
    if (replyTo !== null) onCancelReply();
    setValue('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  const insertEmoji = (emoji: string) => {
    const textarea = textareaRef.current;
    if (textarea === null) {
      setValue((previous) => previous + emoji);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    setValue((previous) => previous.slice(0, start) + emoji + previous.slice(end));
    window.requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + emoji.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const attachImage = async (file: File) => {
    setIsProcessingImage(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPendingImage(dataUrl);
    } catch (error: unknown) {
      notify.error(
        error instanceof Error ? error.message : 'Không thể xử lý ảnh.',
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file !== undefined) {
      void attachImage(file);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const imageItem = Array.from(event.clipboardData.items).find((item) =>
      item.type.startsWith('image/'),
    );
    if (imageItem === undefined) {
      return;
    }
    const file = imageItem.getAsFile();
    if (file === null) {
      return;
    }
    event.preventDefault();
    void attachImage(file);
  };

  return (
    <div className="message-input-wrapper">
      {replyTo !== null && (
        <div className="message-reply-preview">
          <div className="message-reply-preview-content">
            <strong>Trả lời @{replyTo.senderId}</strong>
            <span>{replyTo.content}</span>
          </div>
          <button
            type="button"
            className="message-reply-cancel"
            onClick={onCancelReply}
            aria-label="Hủy trả lời tin nhắn"
            title="Hủy trả lời"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {pendingImage !== null && (
        <div className="message-attachment-preview">
          <img
            className="message-attachment-image"
            src={pendingImage}
            alt="Ảnh đính kèm"
          />
          <button
            type="button"
            className="message-attachment-remove"
            onClick={() => setPendingImage(null)}
            aria-label="Bỏ ảnh đính kèm"
          >
            <X size={14} />
          </button>
        </div>
      )}
      {isEmojiPickerOpen && (
        <div className="emoji-picker">
          {CHAT_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="emoji-picker-item"
              onClick={() => insertEmoji(emoji)}
              aria-label={`Chèn ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      <div className="message-input">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="message-attach-input"
          onChange={handleFileChange}
        />
        <button
          type="button"
          className="message-attach-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isDisconnected || isBusy}
          aria-label="Đính kèm ảnh"
        >
          <ImagePlus size={18} />
        </button>
        <button
          type="button"
          className="message-attach-button"
          onClick={() => setIsEmojiPickerOpen((previous) => !previous)}
          disabled={isDisconnected}
          aria-label="Chọn biểu tượng cảm xúc"
        >
          <Smile size={18} />
        </button>
        <textarea
          ref={textareaRef}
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
          onPaste={handlePaste}
        />
        <button
          type="button"
          className="message-send-button"
          onClick={() => {
            void handleSend();
          }}
          disabled={isDisconnected || isBusy || !canSend}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
