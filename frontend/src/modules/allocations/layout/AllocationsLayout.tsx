import { Navigate, Outlet } from 'react-router-dom';
import { ModuleSubNav } from '../../../shared/components/ModuleSubNav';

const ALLOC_NAV = [
  { to: '/allocations', label: 'Active Allocations', end: true },
  { to: '/allocations/transfers', label: 'Transfer Requests' },
];

export default function AllocationsLayout() {
  return (
    <div className="space-y-6">
      <ModuleSubNav title="Allocations & Transfers" subtitle="Manage asset assignments and transfer requests" items={ALLOC_NAV} />
      <Outlet />
    </div>
  );
}

export function AllocationsIndexRedirect() {
  return <Navigate to="/allocations" replace />;
}
