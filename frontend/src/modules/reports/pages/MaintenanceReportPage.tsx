import { useEffect, useState } from 'react';
import { reportsApi } from '../api';
import { Card, CardHeader, LoadingSpinner } from '../../../shared/components/ui';

export default function MaintenanceReportPage() {
  const [data, setData] = useState<Awaited<ReturnType<typeof reportsApi.getMaintenanceFrequency>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { reportsApi.getMaintenanceFrequency().then(setData).finally(() => setLoading(false)); }, []);
  if (loading) return <LoadingSpinner />;

  return (
    <Card>
      <CardHeader title="Maintenance Frequency" subtitle="By asset" />
      <div className="px-6 pb-4 space-y-2">
        {data.length === 0 ? <p className="text-sm text-slate-500 py-4 text-center">No maintenance data yet</p> : data.map((m) => (
          <div key={m.tag} className="flex justify-between py-2 border-b border-slate-50">
            <div><p className="text-sm font-medium">{m.tag}</p><p className="text-xs text-slate-500">{m.category}</p></div>
            <span className="text-sm font-semibold text-amber-600">{m.count} requests</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
