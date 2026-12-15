import { Navigate, Outlet } from 'react-router-dom';
import { ROUTE_PATHS } from './routePaths';
import { useSession } from '../../modules/auth/hooks/useSession';

const ProtectedRoute = () => {
  const session = useSession();
  if (session === null) {
    return <Navigate to={ROUTE_PATHS.LOGIN} replace />;
  }
  return <Outlet />;
};

export default ProtectedRoute;
