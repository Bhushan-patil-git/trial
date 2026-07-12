import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { assetsApi } from '../api';
import { Asset } from '../../../shared/types';
import { Badge, LoadingSpinner, formatDate } from '../../../shared/components/ui';

export default function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) assetsApi.get(id).then(setAsset).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!asset) return <div className="text-red-600">Asset not found</div>;

  return (
    <div className="space-y-6">
      <Link to="/assets" className="text-sm text-brand-600 hover:underline">← Back to Asset Directory</Link>
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{asset.tag} — {asset.name}</h2>
          <Badge status={asset.status} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div><span className="text-slate-500">Category:</span> {asset.category?.name}</div>
          <div><span className="text-slate-500">Serial:</span> {asset.serialNumber || '—'}</div>
          <div><span className="text-slate-500">Location:</span> {asset.location || '—'}</div>
          <div><span className="text-slate-500">Condition:</span> {asset.condition}</div>
          <div><span className="text-slate-500">Acquired:</span> {formatDate(asset.acquisitionDate)}</div>
          <div><span className="text-slate-500">Bookable:</span> {asset.isBookable ? 'Yes' : 'No'}</div>
        </div>
        {asset.allocations && asset.allocations.length > 0 && (
          <div className="mt-6">
            <h4 className="font-medium mb-2">Allocation History</h4>
            {asset.allocations.map((al) => (
              <div key={al.id} className="py-2 border-b border-slate-100 flex justify-between text-sm">
                <span>{al.employee?.name || 'Dept allocation'}</span>
                <Badge status={al.status} />
              </div>
            ))}
          </div>
        )}
        {asset.maintenanceRequests && asset.maintenanceRequests.length > 0 && (
          <div className="mt-6">
            <h4 className="font-medium mb-2">Maintenance History</h4>
            {asset.maintenanceRequests.map((m) => (
              <div key={m.id} className="py-2 border-b border-slate-100 text-sm">
                <div className="flex justify-between"><span>{m.description}</span><Badge status={m.status} /></div>
                <p className="text-xs text-slate-500">By {m.raisedBy?.name}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
