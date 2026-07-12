import { Navigate, Outlet } from 'react-router-dom';
import { ModuleSubNav } from '../../../shared/components/ModuleSubNav';

const REPORTS_NAV = [
  { to: '/reports', label: 'Overview', end: true },
  { to: '/reports/utilization', label: 'Utilization' },
  { to: '/reports/maintenance', label: 'Maintenance' },
  { to: '/reports/departments', label: 'Departments' },
];

export default function ReportsLayout() {
  return (
    <div className="space-y-6">
      <ModuleSubNav title="Reports & Analytics" subtitle="Operational insights and trends" items={REPORTS_NAV} />
      <Outlet />
    </div>
  );
}
