import { Navigate, Outlet } from 'react-router-dom';
import { ModuleSubNav } from '../../../shared/components/ModuleSubNav';

const ASSETS_NAV = [
  { to: '/assets', label: 'Asset Directory', end: true },
  { to: '/assets/register', label: 'Register Asset' },
];

export default function AssetsLayout() {
  return (
    <div className="space-y-6">
      <ModuleSubNav title="Asset Management" subtitle="Register and track organizational assets" items={ASSETS_NAV} />
      <Outlet />
    </div>
  );
}
