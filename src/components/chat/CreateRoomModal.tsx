import { useState } from 'react';
import { X } from 'lucide-react';
import ErrorMessage from '../common/ErrorMessage';

export interface CreateRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate?: (roomName: string) => void | Promise<void>;
}

const CreateRoomModal = ({ isOpen, onClose, onCreate }: CreateRoomModalProps) => {
  const [roomName, setRoomName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) {
    return null;
  }

  const resetAndClose = (afterSubmission = false) => {
    if (isSubmitting && !afterSubmission) return;
    setRoomName('');
    setError('');
    onClose();
  };

  const handleSubmit = async () => {
    const trimmedName = roomName.trim();

    if (trimmedName === '') {
      setError('Vui lòng nhập tên phòng');
      return;
    }

    if (onCreate === undefined) {
      resetAndClose(true);
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      await onCreate(trimmedName);
      setIsSubmitting(false);
      resetAndClose(true);
    } catch (submitError: unknown) {
      setIsSubmitting(false);
      setError(submitError instanceof Error ? submitError.message : 'Không thể tạo phòng.');
    }
  };

  return (
    <div className="modal-overlay" onClick={() => resetAndClose()}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Tạo phòng chat</h2>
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
            <label className="form-label" htmlFor="room-name">
              Tên phòng
            </label>
            <input
              id="room-name"
              className="form-input"
              value={roomName}
              placeholder="Nhập tên phòng..."
              disabled={isSubmitting}
              onChange={(event) => {
                setRoomName(event.target.value);
                setError('');
              }}
            />
          </div>

          <p className="form-hint">
            Bạn sẽ là chủ phòng và thành viên đầu tiên. API hiện tại chưa hỗ trợ mời thêm thành viên.
          </p>

          {error !== '' && <ErrorMessage message={error} />}
        </div>

        <div className="modal-footer">
          <button type="button" className="modal-button modal-button-secondary" onClick={() => resetAndClose()} disabled={isSubmitting}>
            Hủy
          </button>
          <button type="button" className="modal-button modal-button-primary" onClick={() => { void handleSubmit(); }} disabled={isSubmitting}>
            {isSubmitting ? 'Đang tạo...' : 'Tạo phòng'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateRoomModal;
