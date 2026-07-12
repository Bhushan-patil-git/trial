import { Navigate, Outlet } from 'react-router-dom';
import { ModuleSubNav } from '../../../shared/components/ModuleSubNav';

const NOTIF_NAV = [
  { to: '/notifications', label: 'Notifications', end: true },
  { to: '/notifications/activity-logs', label: 'Activity Logs' },
];

export default function NotificationsLayout() {
  return (
    <div className="space-y-6">
      <ModuleSubNav title="Notifications & Activity" subtitle="Stay informed on system events" items={NOTIF_NAV} />
      <Outlet />
    </div>
  );
}
