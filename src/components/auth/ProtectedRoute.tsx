import { Navigate, useLocation } from 'react-router-dom';
import { useAuth, useRole } from '@/hooks/auth/useAuth';
import { LoadingPage } from '@/components/common/LoadingSpinner';
import type { UserRole } from '@/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requireApproval?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
  requireApproval = false,
}) => {
  const { isAuthenticated, isInitialized, isLoading, user } = useAuth();
  const { isApprovedTeacher, isTeacher } = useRole();
  const location = useLocation();

  // Show loading while initializing
  if (!isInitialized || isLoading) {
    return <LoadingPage />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role permissions
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Check teacher approval
  if (requireApproval && isTeacher && !isApprovedTeacher) {
    return <Navigate to="/pending-approval" replace />;
  }

  return <>{children}</>;
};
