import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { MainLayout, AuthLayout, GameLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

// Public Pages
import { LandingPage } from '@/pages/public/LandingPage';
import { LoginPage } from '@/pages/public/LoginPage';
import { RegisterPage } from '@/pages/public/RegisterPage';
import { JoinGamePage } from '@/pages/public/JoinGamePage';

// Dashboard Pages (lazy loaded)
import { lazy, Suspense } from 'react';
import { LoadingPage } from '@/components/common/LoadingSpinner';
import { useRole } from '@/hooks/auth/useAuth';

const StudentDashboard = lazy(() => import('@/pages/student/DashboardPage').then(m => ({ default: m.StudentDashboardPage })));
const TeacherDashboard = lazy(() => import('@/pages/teacher/DashboardPage').then(m => ({ default: m.TeacherDashboardPage })));
const CreateQuizPage = lazy(() => import('@/pages/teacher/CreateQuizPage').then(m => ({ default: m.CreateQuizPage })));
const SuperAdminDashboard = lazy(() => import('@/pages/super-admin/DashboardPage').then(m => ({ default: m.SuperAdminDashboardPage })));

// Game Pages
const WaitingPage = lazy(() => import('@/pages/game/WaitingPage').then(m => ({ default: m.WaitingPage })));
const PlayingPage = lazy(() => import('@/pages/game/PlayingPage').then(m => ({ default: m.PlayingPage })));
const ResultsPage = lazy(() => import('@/pages/game/ResultsPage').then(m => ({ default: m.ResultsPage })));

// Error Pages
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })));

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<LoadingPage />}>
    <Component />
  </Suspense>
);

const router = createBrowserRouter([
  // Public routes with main layout
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      {
        path: '/dashboard',
        element: (
          <ProtectedRoute>
            <DashboardRedirect />
          </ProtectedRoute>
        ),
      },
      {
        path: '/student',
        children: [
          {
            path: 'dashboard',
            element: (
              <ProtectedRoute allowedRoles={['student']}>
                {withSuspense(() => <StudentDashboard />)}
              </ProtectedRoute>
            ),
          },
        ],
      },
      {
        path: '/teacher',
        children: [
          {
            path: 'dashboard',
            element: (
              <ProtectedRoute allowedRoles={['teacher']} requireApproval>
                {withSuspense(() => <TeacherDashboard />)}
              </ProtectedRoute>
            ),
          },
          {
            path: 'quiz/create',
            element: (
              <ProtectedRoute allowedRoles={['teacher']} requireApproval>
                {withSuspense(() => <CreateQuizPage />)}
              </ProtectedRoute>
            ),
          },
        ],
      },
      {
        path: '/admin',
        children: [
          {
            path: 'dashboard',
            element: (
              <ProtectedRoute allowedRoles={['super_admin']}>
                {withSuspense(() => <SuperAdminDashboard />)}
              </ProtectedRoute>
            ),
          },
        ],
      },
    ],
  },

  // Auth routes
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },

  // Join game (standalone)
  { path: '/join', element: <JoinGamePage /> },

  // Game routes
  {
    element: <GameLayout />,
    children: [
      {
        path: '/game/waiting/:roomCode',
        element: withSuspense(() => <WaitingPage />),
      },
      {
        path: '/game/play/:roomId',
        element: withSuspense(() => <PlayingPage />),
      },
      {
        path: '/game/results/:roomId',
        element: withSuspense(() => <ResultsPage />),
      },
    ],
  },

  // Error routes
  { path: '/404', element: withSuspense(() => <NotFoundPage />) },
  { path: '*', element: <Navigate to="/404" replace /> },
]);

// Redirect based on user role
function DashboardRedirect() {
  const { isSuperAdmin, isTeacher, isApprovedTeacher } = useRole();

  if (isSuperAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  if (isTeacher && isApprovedTeacher) {
    return <Navigate to="/teacher/dashboard" replace />;
  }
  return <Navigate to="/student/dashboard" replace />;
}

export const AppRouter: React.FC = () => {
  return <RouterProvider router={router} />;
};
