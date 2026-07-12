import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './shared/context/AuthContext';
import { ProtectedRoute } from './shared/components/ProtectedRoute';
import Layout from './shared/components/Layout';
import { LoadingSpinner } from './shared/components/ui';

import LoginPage from './modules/auth/pages/LoginPage';
import DashboardPage from './modules/dashboard/pages/DashboardPage';

import OrganizationLayout, { OrganizationIndexRedirect } from './modules/organization/layout/OrganizationLayout';
import DepartmentsPage from './modules/organization/pages/DepartmentsPage';
import CategoriesPage from './modules/organization/pages/CategoriesPage';
import EmployeesPage from './modules/organization/pages/EmployeesPage';

import AssetsLayout from './modules/assets/layout/AssetsLayout';
import AssetListPage from './modules/assets/pages/AssetListPage';
import AssetRegisterPage from './modules/assets/pages/AssetRegisterPage';
import AssetDetailPage from './modules/assets/pages/AssetDetailPage';

import AllocationsLayout from './modules/allocations/layout/AllocationsLayout';
import ActiveAllocationsPage from './modules/allocations/pages/ActiveAllocationsPage';
import TransfersPage from './modules/allocations/pages/TransfersPage';

import BookingsPage from './modules/bookings/pages/BookingsPage';

import MaintenanceLayout from './modules/maintenance/layout/MaintenanceLayout';
import MaintenanceListPage from './modules/maintenance/pages/MaintenanceListPage';
import CreateMaintenancePage from './modules/maintenance/pages/CreateMaintenancePage';

import AuditsPage from './modules/audits/pages/AuditsPage';

import ReportsLayout from './modules/reports/layout/ReportsLayout';
import ReportsOverviewPage from './modules/reports/pages/ReportsOverviewPage';
import UtilizationReportPage from './modules/reports/pages/UtilizationReportPage';
import MaintenanceReportPage from './modules/reports/pages/MaintenanceReportPage';
import DepartmentReportPage from './modules/reports/pages/DepartmentReportPage';

import NotificationsLayout from './modules/notifications/layout/NotificationsLayout';
import NotificationsListPage from './modules/notifications/pages/NotificationsListPage';
import ActivityLogsPage from './modules/notifications/pages/ActivityLogsPage';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/" element={<DashboardPage />} />

        <Route path="/organization" element={<ProtectedRoute roles={['ADMIN']}><OrganizationLayout /></ProtectedRoute>}>
          <Route index element={<OrganizationIndexRedirect />} />
          <Route path="departments" element={<DepartmentsPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="employees" element={<EmployeesPage />} />
        </Route>

        <Route path="/assets" element={<AssetsLayout />}>
          <Route index element={<AssetListPage />} />
          <Route path="register" element={<ProtectedRoute roles={['ADMIN', 'ASSET_MANAGER']}><AssetRegisterPage /></ProtectedRoute>} />
        </Route>
        <Route path="/assets/:id" element={<AssetDetailPage />} />

        <Route path="/allocations" element={<AllocationsLayout />}>
          <Route index element={<ActiveAllocationsPage />} />
          <Route path="transfers" element={<TransfersPage />} />
        </Route>

        <Route path="/bookings" element={<BookingsPage />} />

        <Route path="/maintenance" element={<MaintenanceLayout />}>
          <Route index element={<MaintenanceListPage />} />
          <Route path="new" element={<CreateMaintenancePage />} />
        </Route>

        <Route path="/audits" element={<ProtectedRoute roles={['ADMIN', 'ASSET_MANAGER']}><AuditsPage /></ProtectedRoute>} />

        <Route path="/reports" element={<ProtectedRoute roles={['ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD']}><ReportsLayout /></ProtectedRoute>}>
          <Route index element={<ReportsOverviewPage />} />
          <Route path="utilization" element={<UtilizationReportPage />} />
          <Route path="maintenance" element={<MaintenanceReportPage />} />
          <Route path="departments" element={<DepartmentReportPage />} />
        </Route>

        <Route path="/notifications" element={<NotificationsLayout />}>
          <Route index element={<NotificationsListPage />} />
          <Route path="activity-logs" element={<ActivityLogsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
