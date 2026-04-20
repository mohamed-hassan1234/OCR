import { Navigate, Route, Routes } from 'react-router-dom';

import AppShell from './components/AppShell';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';
import ResultDetailPage from './pages/ResultDetailPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AuditLogPage from './pages/admin/AuditLogPage';
import ClassManagementPage from './pages/admin/ClassManagementPage';
import CourseManagementPage from './pages/admin/CourseManagementPage';
import ExamEntryScanPage from './pages/admin/ExamEntryScanPage';
import ExamManagementPage from './pages/admin/ExamManagementPage';
import ResultManagementPage from './pages/admin/ResultManagementPage';
import StudentManagementPage from './pages/admin/StudentManagementPage';
import MyResultsPage from './pages/student/MyResultsPage';
import ProfilePage from './pages/student/ProfilePage';
import StudentDashboardPage from './pages/student/StudentDashboardPage';

const DashboardLayout = ({ children, roles }) => (
  <ProtectedRoute roles={roles}>
    <AppShell>{children}</AppShell>
  </ProtectedRoute>
);

const RootRedirect = () => {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 text-sm text-stone-600">
        Loading exam result system...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />;
};

const App = () => (
  <Routes>
    <Route path="/" element={<RootRedirect />} />
    <Route path="/login" element={<LoginPage mode="student" />} />
    <Route path="/admin/login" element={<LoginPage mode="admin" />} />
    <Route
      path="/admin/dashboard"
      element={
        <DashboardLayout roles={['admin']}>
          <AdminDashboardPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/admin/classes"
      element={
        <DashboardLayout roles={['admin']}>
          <ClassManagementPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/admin/courses"
      element={
        <DashboardLayout roles={['admin']}>
          <CourseManagementPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/admin/exams"
      element={
        <DashboardLayout roles={['admin']}>
          <ExamManagementPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/admin/students"
      element={
        <DashboardLayout roles={['admin']}>
          <StudentManagementPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/admin/exam-entry"
      element={
        <DashboardLayout roles={['admin']}>
          <ExamEntryScanPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/admin/results"
      element={
        <DashboardLayout roles={['admin']}>
          <ResultManagementPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/admin/audit-logs"
      element={
        <DashboardLayout roles={['admin']}>
          <AuditLogPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/student/dashboard"
      element={
        <DashboardLayout roles={['student']}>
          <StudentDashboardPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/student/results"
      element={
        <DashboardLayout roles={['student']}>
          <MyResultsPage />
        </DashboardLayout>
      }
    />
    <Route
      path="/student/profile"
      element={
        <DashboardLayout roles={['student']}>
          <ProfilePage />
        </DashboardLayout>
      }
    />
    <Route
      path="/results/:id"
      element={
        <DashboardLayout roles={['admin', 'student']}>
          <ResultDetailPage />
        </DashboardLayout>
      }
    />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
);

export default App;
