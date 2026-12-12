import { useState } from 'react';
import { X } from 'lucide-react';
import ErrorMessage from '../common/ErrorMessage';

export interface JoinRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoin?: (roomName: string) => void;
}

const JoinRoomModal = ({ isOpen, onClose, onJoin }: JoinRoomModalProps) => {
  const [roomName, setRoomName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) {
    return null;
  }

  const resetAndClose = () => {
    setRoomName('');
    setError('');
    onClose();
  };

  const handleSubmit = () => {
    const trimmedName = roomName.trim();

    if (trimmedName === '') {
      setError('Vui lòng nhập tên phòng');
      return;
    }

    if (onJoin !== undefined) {
      onJoin(trimmedName);
    }
    resetAndClose();
  };

  return (
    <div className="modal-overlay" onClick={resetAndClose}>
      <div className="modal-card" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Tham gia phòng chat</h2>
          <button
            type="button"
            className="modal-close-button"
            onClick={resetAndClose}
            title="Đóng"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="form-field">
            <label className="form-label" htmlFor="join-room-name">
              Tên phòng
            </label>
            <input
              id="join-room-name"
              className="form-input"
              value={roomName}
              placeholder="Nhập tên phòng cần tham gia..."
              onChange={(event) => {
                setRoomName(event.target.value);
                setError('');
              }}
            />
          </div>

          {error !== '' && <ErrorMessage message={error} />}
        </div>

        <div className="modal-footer">
          <button type="button" className="modal-button modal-button-secondary" onClick={resetAndClose}>
            Hủy
          </button>
          <button type="button" className="modal-button modal-button-primary" onClick={handleSubmit}>
            Tham gia
          </button>
        </div>
      </div>
    </div>
  );
};

export default JoinRoomModal;
