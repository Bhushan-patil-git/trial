import { useEffect, useState } from 'react';
import { reportsApi } from '../api';
import { Card, CardHeader, LoadingSpinner } from '../../../shared/components/ui';

export default function ReportsOverviewPage() {
  const [summary, setSummary] = useState<Awaited<ReturnType<typeof reportsApi.getSummary>> | null>(null);
  const [heatmap, setHeatmap] = useState<{ hour: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([reportsApi.getSummary(), reportsApi.getBookingHeatmap()])
      .then(([s, h]) => { setSummary(s); setHeatmap(h); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  const maxHeat = Math.max(...heatmap.map((h) => h.count), 1);

  return (
    <div className="space-y-6">
      {summary && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4"><p className="text-2xl font-bold">{summary.totalAssets}</p><p className="text-xs text-slate-500">Total Assets</p></Card>
            <Card className="p-4"><p className="text-2xl font-bold">{summary.totalMaintenance}</p><p className="text-xs text-slate-500">Maintenance Requests</p></Card>
            <Card className="p-4"><p className="text-2xl font-bold">{summary.totalBookings}</p><p className="text-xs text-slate-500">Total Bookings</p></Card>
            <Card className="p-4"><p className="text-2xl font-bold">{summary.byCategory.length}</p><p className="text-xs text-slate-500">Categories</p></Card>
          </div>
          <Card>
            <CardHeader title="Asset Status Breakdown" />
            <div className="px-6 pb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              {summary.byStatus.map((s) => (
                <div key={s.status} className="text-center p-4 bg-slate-50 rounded-lg">
                  <p className="text-xl font-bold">{s.count}</p>
                  <p className="text-xs text-slate-500">{s.status.replace(/_/g, ' ')}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
      <Card>
        <CardHeader title="Booking Heatmap" subtitle="Peak usage windows" />
        <div className="px-6 pb-6">
          {heatmap.length === 0 ? <p className="text-sm text-slate-500 py-4 text-center">No booking data yet</p> : (
            <div className="flex items-end gap-2 h-40">
              {heatmap.map((h) => (
                <div key={h.hour} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full bg-brand-500 rounded-t" style={{ height: `${(h.count / maxHeat) * 100}%`, minHeight: h.count > 0 ? '8px' : '2px' }} />
                  <span className="text-[10px] text-slate-500">{h.hour}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
