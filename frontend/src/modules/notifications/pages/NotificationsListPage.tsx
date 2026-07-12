import { useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationsApi } from '../api';
import { Notification } from '../../../shared/types';
import { Card, CardHeader, Button, LoadingSpinner, formatDateTime } from '../../../shared/components/ui';

export default function NotificationsListPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setNotifications(await notificationsApi.list());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner />;

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <>
      {unread > 0 && (
        <div className="flex justify-end mb-4">
          <Button variant="secondary" onClick={async () => { await notificationsApi.markAllRead(); load(); }}>
            <CheckCheck size={16} /> Mark All Read
          </Button>
        </div>
      )}
      <Card>
        <CardHeader title="Notifications" subtitle={`${unread} unread`} />
        <div className="divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <p className="px-6 py-12 text-center text-slate-500">No notifications yet</p>
          ) : notifications.map((n) => (
            <div key={n.id} className={`px-6 py-4 flex items-start gap-4 ${!n.read ? 'bg-brand-50/50' : ''}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${!n.read ? 'bg-brand-100 text-brand-600' : 'bg-slate-100 text-slate-400'}`}>
                <Bell size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{n.title}</p>
                <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                <p className="text-xs text-slate-400 mt-1">{formatDateTime(n.createdAt)}</p>
              </div>
              {!n.read && <Button variant="ghost" onClick={async () => { await notificationsApi.markRead(n.id); load(); }}>Mark read</Button>}
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
