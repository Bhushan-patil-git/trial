import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye } from 'lucide-react';
import { assetsApi } from '../api';
import { Asset } from '../../../shared/types';
import { Card, Select, Badge, LoadingSpinner } from '../../../shared/components/ui';

export default function AssetListPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (statusFilter) params.set('status', statusFilter);
    assetsApi.list(params).then(setAssets).finally(() => setLoading(false));
  }, [search, statusFilter]);

  return (
    <>
      <div className="flex gap-3 flex-wrap mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by tag, name, serial..." className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <Select value={statusFilter} onChange={setStatusFilter} options={[
          { value: '', label: 'All Statuses' }, { value: 'AVAILABLE', label: 'Available' },
          { value: 'ALLOCATED', label: 'Allocated' }, { value: 'UNDER_MAINTENANCE', label: 'Under Maintenance' },
        ]} />
      </div>
      {loading ? <LoadingSpinner /> : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500">
                  <th className="px-6 py-3 font-medium">Tag</th>
                  <th className="px-6 py-3 font-medium">Name</th>
                  <th className="px-6 py-3 font-medium">Category</th>
                  <th className="px-6 py-3 font-medium">Location</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Holder</th>
                  <th className="px-6 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {assets.map((a) => (
                  <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-6 py-3 font-mono font-medium text-brand-700">{a.tag}</td>
                    <td className="px-6 py-3">{a.name}</td>
                    <td className="px-6 py-3">{a.category?.name}</td>
                    <td className="px-6 py-3 text-slate-500">{a.location || '—'}</td>
                    <td className="px-6 py-3"><Badge status={a.status} /></td>
                    <td className="px-6 py-3 text-slate-500">{a.allocations?.[0]?.employee?.name || '—'}</td>
                    <td className="px-6 py-3">
                      <button onClick={() => navigate(`/assets/${a.id}`)} className="text-brand-600 hover:text-brand-700"><Eye size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
