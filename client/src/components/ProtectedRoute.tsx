import { Navigate, useLocation, useParams } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { token } = useAuthStore();
  const location = useLocation();
  const { subdomain } = useParams();

  if (!token) {
    const path = location.pathname;
    if (path.includes('/platform')) {
      return <Navigate to="/platform/login" replace />;
    }
    return <Navigate to={`/${subdomain}/login`} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
