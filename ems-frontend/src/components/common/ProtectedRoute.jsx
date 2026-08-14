// ems-frontend/src/components/common/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
  const { auth, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(auth.role)) {
    return <Navigate to={auth.role === 'EMPLOYEE' ? '/my-workspace' : '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;