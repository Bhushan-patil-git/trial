import { useEffect, useState } from 'react';
import { Plus, Pencil } from 'lucide-react';
import { organizationApi } from '../api';
import { AssetCategory } from '../../../shared/types';
import { Card, CardHeader, Button, Input, Select, Modal, Badge, LoadingSpinner } from '../../../shared/components/ui';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<AssetCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    setCategories(await organizationApi.getCategories());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    const payload = { name: editItem.name, status: editItem.status || 'ACTIVE' };
    if (editItem.id) await organizationApi.updateCategory(editItem.id, payload);
    else await organizationApi.createCategory(payload);
    setModalOpen(false);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <>
      <Card>
        <CardHeader
          title="Asset Categories"
          action={<Button onClick={() => { setEditItem({}); setModalOpen(true); }}><Plus size={16} /> Add Category</Button>}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-slate-500">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Custom Fields</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium">{c.name}</td>
                  <td className="px-6 py-3 text-slate-500">{c.customFields || '—'}</td>
                  <td className="px-6 py-3"><Badge status={c.status} /></td>
                  <td className="px-6 py-3">
                    <button onClick={() => { setEditItem({ id: c.id, name: c.name, status: c.status }); setModalOpen(true); }} className="text-brand-600"><Pencil size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem.id ? 'Edit Category' : 'New Category'}>
        <div className="space-y-4">
          <Input label="Name" value={editItem.name || ''} onChange={(v) => setEditItem({ ...editItem, name: v })} required />
          <Select label="Status" value={editItem.status || 'ACTIVE'} onChange={(v) => setEditItem({ ...editItem, status: v })} options={[{ value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }]} />
          <Button onClick={save} className="w-full justify-center">Save</Button>
        </div>
      </Modal>
    </>
  );
}
