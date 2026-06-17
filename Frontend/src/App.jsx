import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider } from './components/common/ToastProvider';
import Layout from './components/layout/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProgramListPage from './pages/ProgramListPage';
import ProgramDetailPage from './pages/ProgramDetailPage';
import PolicyListPage from './pages/PolicyListPage';
import PolicyDetailPage from './pages/PolicyDetailPage';
import EvidenceUploadPage from './pages/EvidenceUploadPage';
import ExceptionQueuePage from './pages/ExceptionQueuePage';
import AuditLogPage from './pages/AuditLogPage';
import ExportPage from './pages/ExportPage';
import NotificationsPage from './pages/NotificationsPage';

/**
 * ProtectedRoute guards authenticated routes.
 * Redirects to /login when the user is not authenticated.
 * Shows a loading indicator while auth state is being restored.
 */
function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" role="status">
          <span className="sr-only">Loading…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

/**
 * Root application component.
 * Sets up routing, authentication, notifications, and toast providers.
 */
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <ToastProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<Layout />}>
                  <Route index element={<Navigate to="/dashboard" replace />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="programs" element={<ProgramListPage />} />
                  <Route path="programs/:id" element={<ProgramDetailPage />} />
                  <Route path="policies" element={<PolicyListPage />} />
                  <Route path="policies/:id" element={<PolicyDetailPage />} />
                  <Route path="evidence" element={<EvidenceUploadPage />} />
                  <Route path="exceptions" element={<ExceptionQueuePage />} />
                  <Route path="audit" element={<AuditLogPage />} />
                  <Route path="export" element={<ExportPage />} />
                  <Route path="notifications" element={<NotificationsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </ToastProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
