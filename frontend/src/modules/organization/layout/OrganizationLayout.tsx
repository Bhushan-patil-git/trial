import { Navigate, Outlet } from 'react-router-dom';
import { ModuleSubNav } from '../../../shared/components/ModuleSubNav';

const ORG_NAV = [
  { to: '/organization/departments', label: 'Departments', end: true },
  { to: '/organization/categories', label: 'Asset Categories' },
  { to: '/organization/employees', label: 'Employee Directory' },
];

export default function OrganizationLayout() {
  return (
    <div className="space-y-6">
      <ModuleSubNav
        title="Organization Setup"
        subtitle="Manage departments, categories, and employee roles"
        items={ORG_NAV}
      />
      <Outlet />
    </div>
  );
}

export function OrganizationIndexRedirect() {
  return <Navigate to="/organization/departments" replace />;
}
