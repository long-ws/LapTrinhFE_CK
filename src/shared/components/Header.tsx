import viteLogo from '../../assets/vite.svg';
import { useSession } from '../../modules/auth/hooks/useSession';
import { useUserOnlineStatus } from '../../modules/presence/hooks/useUserOnlineStatus';
import { useConnectionStatus } from '../hooks/useConnectionStatus';
import { CONNECTION_STATUS } from '../constants/socket.constants';
import type { ConnectionStatus } from '../constants/socket.constants';
import { getAvatarTone } from '../utils/avatar';

function getStatusText(
  connectionStatus: ConnectionStatus,
  isOnline: boolean,
): string {
  if (connectionStatus === CONNECTION_STATUS.CONNECTING) {
    return 'Đang kết nối lại...';
  }
  return isOnline ? 'Đang hoạt động' : 'Không hoạt động';
}

function getStatusDotClass(
  connectionStatus: ConnectionStatus,
  isOnline: boolean,
): string {
  if (connectionStatus === CONNECTION_STATUS.CONNECTING) {
    return 'status-dot status-dot-reconnect';
  }
  return isOnline ? 'status-dot' : 'status-dot status-dot-offline';
}

const Header = () => {
  const session = useSession();
  const displayName = session?.username ?? 'Người dùng';
  const connectionStatus = useConnectionStatus();
  const isContactOnline = useUserOnlineStatus(session?.username);
  const isOnline =
    connectionStatus === CONNECTION_STATUS.CONNECTED && isContactOnline;
  const statusText = getStatusText(connectionStatus, isOnline);
  const statusDotClass = getStatusDotClass(connectionStatus, isOnline);
  const avatarText = displayName.trim().charAt(0).toUpperCase() || '?';

  return (
    <header className="top-bar">
      <div className="brand">
        <img src={viteLogo} alt="ViteChat" className="logo" />
        <span className="brand-name">ViteChat</span>
      </div>

      <div className="account">
        <div className="user">
          <span className={`avatar ${getAvatarTone(displayName)}`}>
            {avatarText}
          </span>
          <span className="user-info">
            <span className="username">{displayName}</span>
            <span className="status">
              <span className={statusDotClass}></span>
              {statusText}
            </span>
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
