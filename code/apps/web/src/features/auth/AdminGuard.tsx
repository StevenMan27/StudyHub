import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { LoadingRouteSvg } from '../../components/states/LoadingSvgs';

export function AdminGuard({ children }: { children: ReactNode }) {
  const { isLoading, hasAdminSession } = useAuth();

  if (isLoading) {
    return <LoadingRouteSvg />;
  }

  if (!hasAdminSession) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}
