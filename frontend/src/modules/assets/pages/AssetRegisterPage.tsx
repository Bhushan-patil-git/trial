import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { assetsApi } from '../api';
import { AssetCategory } from '../../../shared/types';
import { useAuth } from '../../../shared/context/AuthContext';
import { Button, Input, Select, LoadingSpinner } from '../../../shared/components/ui';

export default function AssetRegisterPage() {
  const [categories, setCategories] = useState<AssetCategory[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const { isRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { assetsApi.getCategories().then(setCategories).finally(() => setLoading(false)); }, []);

  if (!isRole('ADMIN', 'ASSET_MANAGER')) {
    return <div className="text-red-600">You do not have permission to register assets.</div>;
  }
  if (loading) return <LoadingSpinner />;

  const handleCreate = async () => {
    setError('');
    try {
      await assetsApi.create({
        name: form.name, categoryId: form.categoryId, serialNumber: form.serialNumber,
        acquisitionDate: form.acquisitionDate, acquisitionCost: form.acquisitionCost ? parseFloat(form.acquisitionCost) : null,
        condition: form.condition || 'Good', location: form.location, isBookable: form.isBookable === 'true',
      });
      navigate('/assets');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create asset');
    }
  };

  return (
    <div className="max-w-lg">
      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <Input label="Asset Name" value={form.name || ''} onChange={(v) => setForm({ ...form, name: v })} required />
        <Select label="Category" value={form.categoryId || ''} onChange={(v) => setForm({ ...form, categoryId: v })} options={[{ value: '', label: 'Select...' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]} />
        <Input label="Serial Number" value={form.serialNumber || ''} onChange={(v) => setForm({ ...form, serialNumber: v })} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Acquisition Date" type="date" value={form.acquisitionDate || ''} onChange={(v) => setForm({ ...form, acquisitionDate: v })} />
          <Input label="Acquisition Cost" type="number" value={form.acquisitionCost || ''} onChange={(v) => setForm({ ...form, acquisitionCost: v })} />
        </div>
        <Input label="Location" value={form.location || ''} onChange={(v) => setForm({ ...form, location: v })} />
        <Select label="Bookable Resource?" value={form.isBookable || 'false'} onChange={(v) => setForm({ ...form, isBookable: v })} options={[{ value: 'false', label: 'No' }, { value: 'true', label: 'Yes' }]} />
        <Button onClick={handleCreate} className="w-full justify-center">Register Asset</Button>
      </div>
    </div>
  );
}
