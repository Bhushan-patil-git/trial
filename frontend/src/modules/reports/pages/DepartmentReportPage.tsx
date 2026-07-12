import { useEffect, useState } from 'react';
import { reportsApi } from '../api';
import { Card, CardHeader, LoadingSpinner } from '../../../shared/components/ui';

export default function DepartmentReportPage() {
  const [data, setData] = useState<Awaited<ReturnType<typeof reportsApi.getDepartmentAllocations>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { reportsApi.getDepartmentAllocations().then(setData).finally(() => setLoading(false)); }, []);
  if (loading) return <LoadingSpinner />;

  return (
    <Card>
      <CardHeader title="Department Allocations" />
      <div className="px-6 pb-4 space-y-2">
        {data.map((d) => (
          <div key={d.name} className="flex justify-between py-2 border-b border-slate-50">
            <div><p className="text-sm font-medium">{d.name}</p><p className="text-xs text-slate-500">{d.memberCount} members</p></div>
            <span className="text-sm font-semibold text-blue-600">{d.activeAllocations} assets</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
