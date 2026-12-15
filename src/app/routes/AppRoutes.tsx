import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import { ROUTE_PATHS } from './routePaths';
import ProtectedRoute from './ProtectedRoute';
import { authService } from '../../modules/auth/services/authService';
import AuthLayout from '../layouts/AuthLayout';
import MainLayout from '../layouts/MainLayout';

import LoginPage from '../../modules/auth/pages/LoginPage';
import RegisterPage from '../../modules/auth/pages/RegisterPage';

import ChatPage from '../pages/ChatPage';

const CheckLogin = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (authService.getSession() !== null) {
      void authService.ensureAuthenticated().catch(() => undefined);
    }
  }, []);

  useEffect(
    () =>
      authService.onSessionExpired(() => {
        navigate(ROUTE_PATHS.LOGIN, { replace: true });
      }),
    [navigate],
  );

  return null;
};

const AppRoutes = () => {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <CheckLogin />
      <Routes>
        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
          <Route path={ROUTE_PATHS.REGISTER} element={<RegisterPage />} />
        </Route>

        {/* Main app routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route
              path={ROUTE_PATHS.ROOT}
              element={<Navigate to={ROUTE_PATHS.CHAT} replace />}
            />
            <Route path={ROUTE_PATHS.CHAT} element={<ChatPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to={ROUTE_PATHS.CHAT} replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
