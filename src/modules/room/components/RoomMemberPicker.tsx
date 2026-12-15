import { useState } from 'react';
import { UserPlus, X } from 'lucide-react';
import { conversationService } from '../../conversation/services/conversationService';
import { notify } from '../../../shared/notifications/notify';

interface RoomMemberPickerProps {
  selected: string[];
  onChange: (members: string[]) => void;
  suggestions: string[];
  exclude: string[];
}

const RoomMemberPicker = ({
  selected,
  onChange,
  suggestions,
  exclude,
}: RoomMemberPickerProps) => {
  const [value, setValue] = useState('');
  const [isChecking, setIsChecking] = useState(false);

  const isDuplicate = (name: string): boolean =>
    selected.includes(name) || exclude.includes(name);

  const addMember = async (rawName: string) => {
    const name = rawName.trim();
    if (name === '') {
      notify.error('Vui lòng nhập tên đăng nhập.');
      return;
    }
    if (isDuplicate(name)) {
      notify.error('Người này đã có trong danh sách.');
      return;
    }

    setIsChecking(true);
    try {
      const exists = await conversationService.checkUserExists(name);
      if (!exists) {
        notify.error('Không tìm thấy tài khoản này.');
        return;
      }
      onChange([...selected, name]);
      setValue('');
    } catch (error: unknown) {
      notify.error(
        error instanceof Error
          ? error.message
          : 'Không kiểm tra được tài khoản.',
      );
    } finally {
      setIsChecking(false);
    }
  };

  const removeMember = (name: string) => {
    onChange(selected.filter((member) => member !== name));
  };

  const availableSuggestions = suggestions.filter(
    (name) => !isDuplicate(name),
  );

  return (
    <div className="form-field">
      <span className="form-label">
        Thành viên{selected.length > 0 ? ` (${selected.length})` : ''}
      </span>

      <div className="member-picker">
        <div className="member-picker-input">
          <input
            className="form-input"
            value={value}
            placeholder="Nhập tên đăng nhập để mời..."
            disabled={isChecking}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                void addMember(value);
              }
            }}
          />
          <button
            type="button"
            className="member-picker-add"
            onClick={() => {
              void addMember(value);
            }}
            disabled={isChecking}
            title="Thêm thành viên"
          >
            <UserPlus size={18} />
          </button>
        </div>

        {selected.length > 0 && (
          <div className="member-chips">
            {selected.map((name) => (
              <span className="member-chip" key={name}>
                {name}
                <button
                  type="button"
                  onClick={() => removeMember(name)}
                  title="Bỏ thành viên"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        {availableSuggestions.length > 0 && (
          <div className="member-suggestions">
            {availableSuggestions.map((name) => (
              <button
                type="button"
                className="member-suggestion"
                key={name}
                onClick={() => {
                  void addMember(name);
                }}
                disabled={isChecking}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomMemberPicker;
