import { useEffect, useState } from 'react';
import { notificationsApi } from '../api';
import { ActivityLog } from '../../../shared/types';
import { Card, CardHeader, LoadingSpinner, formatDateTime } from '../../../shared/components/ui';

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    notificationsApi.getActivityLogs().then(setLogs).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <Card>
      <CardHeader title="Activity Logs" subtitle="Full audit trail of system actions" />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-slate-500">
              <th className="px-6 py-3 font-medium">User</th>
              <th className="px-6 py-3 font-medium">Action</th>
              <th className="px-6 py-3 font-medium">Details</th>
              <th className="px-6 py-3 font-medium">Time</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b border-slate-50">
                <td className="px-6 py-3">{l.user?.name || 'System'}</td>
                <td className="px-6 py-3 font-mono text-xs">{l.action}</td>
                <td className="px-6 py-3 text-slate-500">{l.details || '—'}</td>
                <td className="px-6 py-3 text-slate-500">{formatDateTime(l.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
