import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { maintenanceApi } from '../api';
import { Asset } from '../../../shared/types';
import { Button, Select, LoadingSpinner } from '../../../shared/components/ui';

export default function CreateMaintenancePage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => { maintenanceApi.getAssets().then(setAssets).finally(() => setLoading(false)); }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-lg bg-white rounded-xl border border-slate-200 p-6 space-y-4">
      <Select label="Asset" value={form.assetId || ''} onChange={(v) => setForm({ ...form, assetId: v })} options={[{ value: '', label: 'Select asset...' }, ...assets.map((a) => ({ value: a.id, label: `${a.tag} — ${a.name}` }))]} />
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
      </div>
      <Select label="Priority" value={form.priority || 'MEDIUM'} onChange={(v) => setForm({ ...form, priority: v })} options={[
        { value: 'LOW', label: 'Low' }, { value: 'MEDIUM', label: 'Medium' },
        { value: 'HIGH', label: 'High' }, { value: 'CRITICAL', label: 'Critical' },
      ]} />
      <Button onClick={async () => { await maintenanceApi.create({ assetId: form.assetId, description: form.description, priority: form.priority || 'MEDIUM' }); navigate('/maintenance'); }} className="w-full justify-center">Submit Request</Button>
    </div>
  );
}
