import { NavLink } from 'react-router-dom';
import { MessageSquare, LogOut } from 'lucide-react';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { logoutUser } from '../../services/authService';

export interface NavigationProps {
  currentPath?: string;
  unreadMessagesCount?: number;
}

const Navigation = ({
  unreadMessagesCount = 2,
}: NavigationProps) => {
  const mainNavItems = [
    {
      to: ROUTE_PATHS.CHAT,
      icon: MessageSquare,
      label: 'Tin nhắn',
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : null,
    },
  ];

  return (
    <nav className="left-navigation" aria-label="Thanh điều hướng chính">
      <div className="nav-group nav-top">
        {mainNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
              title={item.label}
              aria-label={item.label}
            >
              <div className="nav-icon-wrapper">
                <Icon size={22} className="nav-icon" />
                {item.badge !== null && (
                  <span className="nav-badge">{item.badge}</span>
                )}
              </div>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="nav-group nav-bottom">
        <NavLink
          to={ROUTE_PATHS.LOGIN}
          className="nav-item nav-item-logout"
          onClick={() => {
            void logoutUser();
          }}
          title="Đăng xuất"
          aria-label="Đăng xuất"
        >
          <div className="nav-icon-wrapper">
            <LogOut size={22} className="nav-icon" />
          </div>
          <span className="nav-label">Đăng xuất</span>
        </NavLink>
      </div>
    </nav>
  );
};

export default Navigation;
