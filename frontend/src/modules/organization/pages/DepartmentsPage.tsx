import { useEffect, useState } from 'react';
import { Plus, Pencil } from 'lucide-react';
import { organizationApi } from '../api';
import { Department, User } from '../../../shared/types';
import { Card, CardHeader, Button, Input, Select, Modal, Badge, LoadingSpinner } from '../../../shared/components/ui';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    const [d, e] = await Promise.all([organizationApi.getDepartments(), organizationApi.getEmployees()]);
    setDepartments(d);
    setEmployees(e);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditItem({}); setModalOpen(true); };
  const openEdit = (d: Department) => {
    setEditItem({ id: d.id, name: d.name, headId: d.headId || '', parentId: d.parentId || '', status: d.status });
    setModalOpen(true);
  };

  const save = async () => {
    const payload = {
      name: editItem.name,
      headId: editItem.headId || null,
      parentId: editItem.parentId || null,
      status: editItem.status || 'ACTIVE',
    };
    if (editItem.id) await organizationApi.updateDepartment(editItem.id, payload);
    else await organizationApi.createDepartment(payload);
    setModalOpen(false);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <>
      <Card>
        <CardHeader
          title="Departments"
          subtitle={`${departments.length} departments`}
          action={<Button onClick={openCreate}><Plus size={16} /> Add Department</Button>}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-slate-500">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Head</th>
                <th className="px-6 py-3 font-medium">Parent</th>
                <th className="px-6 py-3 font-medium">Members</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {departments.map((d) => (
                <tr key={d.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium">{d.name}</td>
                  <td className="px-6 py-3">{d.head?.name || '—'}</td>
                  <td className="px-6 py-3">{d.parent?.name || '—'}</td>
                  <td className="px-6 py-3">{d._count?.members || 0}</td>
                  <td className="px-6 py-3"><Badge status={d.status} /></td>
                  <td className="px-6 py-3">
                    <button onClick={() => openEdit(d)} className="text-brand-600 hover:text-brand-700"><Pencil size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem.id ? 'Edit Department' : 'New Department'}>
        <div className="space-y-4">
          <Input label="Name" value={editItem.name || ''} onChange={(v) => setEditItem({ ...editItem, name: v })} required />
          <Select label="Department Head" value={editItem.headId || ''} onChange={(v) => setEditItem({ ...editItem, headId: v })} options={[{ value: '', label: 'None' }, ...employees.map((e) => ({ value: e.id, label: e.name }))]} />
          <Select label="Parent Department" value={editItem.parentId || ''} onChange={(v) => setEditItem({ ...editItem, parentId: v })} options={[{ value: '', label: 'None' }, ...departments.map((d) => ({ value: d.id, label: d.name }))]} />
          <Select label="Status" value={editItem.status || 'ACTIVE'} onChange={(v) => setEditItem({ ...editItem, status: v })} options={[{ value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }]} />
          <Button onClick={save} className="w-full justify-center">Save</Button>
        </div>
      </Modal>
    </>
  );
}
