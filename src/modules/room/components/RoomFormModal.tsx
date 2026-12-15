import { useState } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { notify } from '../../../shared/notifications/notify';

interface RoomFormModalProps {
  isOpen: boolean;
  title: string;
  inputId: string;
  label?: string;
  placeholder: string;
  submitLabel: string;
  submittingLabel: string;
  emptyMessage?: string;
  errorFallbackMessage: string;
  hint?: string;
  extraContent?: ReactNode;
  onClose: () => void;
  onSubmit: (value: string) => void | Promise<void>;
}

const RoomFormModal = ({
  isOpen,
  title,
  inputId,
  label = 'Tên phòng',
  placeholder,
  submitLabel,
  submittingLabel,
  emptyMessage = 'Vui lòng nhập tên phòng',
  errorFallbackMessage,
  hint,
  extraContent,
  onClose,
  onSubmit,
}: RoomFormModalProps) => {
  const [value, setValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) {
    return null;
  }

  const resetAndClose = (isSubmitted = false) => {
    if (isSubmitting && !isSubmitted) return;
    setValue('');
    onClose();
  };

  const handleSubmit = async () => {
    const trimmedValue = value.trim();
    if (trimmedValue === '') {
      notify.error(emptyMessage);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(trimmedValue);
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
              {label}
            </label>
            <input
              id={inputId}
              className="form-input"
              value={value}
              placeholder={placeholder}
              disabled={isSubmitting}
              onChange={(event) => {
                setValue(event.target.value);
              }}
            />
          </div>

          {extraContent}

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
