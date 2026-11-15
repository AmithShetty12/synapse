import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useCurrentUser } from '../../hooks/useAuth';
import { useAuthStore } from '../../store/authStore';
import { Spinner } from '../ui/Spinner';

export function ProtectedRoute() {
  const { isLoading } = useCurrentUser();
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status === 'loading' && isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <Spinner label="Loading Synapse…" />
      </div>
    );
  }

  if (status === 'guest') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
