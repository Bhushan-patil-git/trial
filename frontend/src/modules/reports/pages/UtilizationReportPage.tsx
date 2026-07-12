import { useEffect, useState } from 'react';
import { reportsApi } from '../api';
import { Card, CardHeader, LoadingSpinner } from '../../../shared/components/ui';

export default function UtilizationReportPage() {
  const [data, setData] = useState<Awaited<ReturnType<typeof reportsApi.getUtilization>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { reportsApi.getUtilization().then(setData).finally(() => setLoading(false)); }, []);
  if (loading) return <LoadingSpinner />;

  return (
    <Card>
      <CardHeader title="Asset Utilization" subtitle="Most used vs idle assets" />
      <div className="px-6 pb-4 space-y-2">
        {data.map((u) => (
          <div key={u.tag} className="flex items-center gap-3 py-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{u.tag} — {u.name}</p>
              <p className="text-xs text-slate-500">{u.category}</p>
            </div>
            <div className="w-24 bg-slate-100 rounded-full h-2">
              <div className="bg-brand-600 h-2 rounded-full" style={{ width: `${Math.min(100, u.utilizationScore * 20)}%` }} />
            </div>
            <span className="text-xs text-slate-500 w-6 text-right">{u.utilizationScore}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
