import { Navigate, Outlet } from 'react-router-dom';
import { ModuleSubNav } from '../../../shared/components/ModuleSubNav';

const MAINT_NAV = [
  { to: '/maintenance', label: 'All Requests', end: true },
  { to: '/maintenance/new', label: 'Raise Request' },
];

export default function MaintenanceLayout() {
  return (
    <div className="space-y-6">
      <ModuleSubNav title="Maintenance Management" subtitle="Route repairs through approval workflow" items={MAINT_NAV} />
      <Outlet />
    </div>
  );
}
