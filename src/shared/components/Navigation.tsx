import { NavLink } from 'react-router-dom';
import { MessageSquare, LogOut } from 'lucide-react';
import { ROUTE_PATHS } from '../../app/routes/routePaths';
import { authService } from '../../modules/auth/services/authService';
import { resetPresence } from '../../modules/presence/store/presenceActions';
import { useAppDispatch } from '../hooks/useAppDispatch';

const Navigation = () => {
  const dispatch = useAppDispatch();
  const mainNavItems = [
    {
      to: ROUTE_PATHS.CHAT,
      icon: MessageSquare,
      label: 'Tin nhắn',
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
            dispatch(resetPresence());
            void authService.logout().catch(() => undefined);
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
