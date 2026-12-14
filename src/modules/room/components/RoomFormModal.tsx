import { useState } from 'react';
import { X } from 'lucide-react';
import { notify } from '../../../shared/notifications/notify';

interface RoomFormModalProps {
  isOpen: boolean;
  title: string;
  inputId: string;
  placeholder: string;
  submitLabel: string;
  submittingLabel: string;
  errorFallbackMessage: string;
  hint?: string;
  onClose: () => void;
  onSubmit: (roomName: string) => void | Promise<void>;
}

const RoomFormModal = ({
  isOpen,
  title,
  inputId,
  placeholder,
  submitLabel,
  submittingLabel,
  errorFallbackMessage,
  hint,
  onClose,
  onSubmit,
}: RoomFormModalProps) => {
  const [roomName, setRoomName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) {
    return null;
  }

  const resetAndClose = (isSubmitted = false) => {
    if (isSubmitting && !isSubmitted) return;
    setRoomName('');
    onClose();
  };

  const handleSubmit = async () => {
    const trimmedName = roomName.trim();
    if (trimmedName === '') {
      notify.error('Vui lòng nhập tên phòng');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(trimmedName);
      setIsSubmitting(false);
      resetAndClose(true);
    } catch (submitError: unknown) {
      setIsSubmitting(false);
      notify.error(
        submitError instanceof Error
          ? submitError.message
          : errorFallbackMessage,
      );
    }
  };

  return (
    <div className="modal-overlay" onClick={() => resetAndClose()}>
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${inputId}-title`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title" id={`${inputId}-title`}>
            {title}
          </h2>
          <button
            type="button"
            className="modal-close-button"
            onClick={() => resetAndClose()}
            title="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-field">
            <label className="form-label" htmlFor={inputId}>
              Tên phòng
            </label>
            <input
              id={inputId}
              className="form-input"
              value={roomName}
              placeholder={placeholder}
              disabled={isSubmitting}
              onChange={(event) => {
                setRoomName(event.target.value);
              }}
            />
          </div>

          {hint !== undefined && <p className="form-hint">{hint}</p>}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="modal-button modal-button-secondary"
            onClick={() => resetAndClose()}
            disabled={isSubmitting}
          >
            Hủy
          </button>
          <button
            type="button"
            className="modal-button modal-button-primary"
            onClick={() => {
              void handleSubmit();
            }}
            disabled={isSubmitting}
          >
            {isSubmitting ? submittingLabel : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoomFormModal;
