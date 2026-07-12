import { useEffect, useState } from 'react';
import { Pencil } from 'lucide-react';
import { organizationApi } from '../api';
import { Department, User } from '../../../shared/types';
import { Card, CardHeader, Button, Input, Select, Modal, Badge, LoadingSpinner } from '../../../shared/components/ui';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Record<string, string>>({});

  const load = async () => {
    setLoading(true);
    const [e, d] = await Promise.all([organizationApi.getEmployees(), organizationApi.getDepartments()]);
    setEmployees(e);
    setDepartments(d);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    await organizationApi.updateEmployee(editItem.id, {
      name: editItem.name,
      departmentId: editItem.departmentId || null,
      role: editItem.role,
      status: editItem.status || 'ACTIVE',
    });
    setModalOpen(false);
    load();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <>
      <Card>
        <CardHeader title="Employee Directory" subtitle="Promote employees to Department Head or Asset Manager here" />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-slate-500">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Department</th>
                <th className="px-6 py-3 font-medium">Role</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium">{e.name}</td>
                  <td className="px-6 py-3">{e.email}</td>
                  <td className="px-6 py-3">{e.department?.name || '—'}</td>
                  <td className="px-6 py-3"><Badge status={e.role} /></td>
                  <td className="px-6 py-3"><Badge status={e.status} /></td>
                  <td className="px-6 py-3">
                    <button onClick={() => { setEditItem({ id: e.id, name: e.name, departmentId: e.departmentId || '', role: e.role, status: e.status }); setModalOpen(true); }} className="text-brand-600"><Pencil size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Edit Employee">
        <div className="space-y-4">
          <Input label="Name" value={editItem.name || ''} onChange={(v) => setEditItem({ ...editItem, name: v })} />
          <Select label="Department" value={editItem.departmentId || ''} onChange={(v) => setEditItem({ ...editItem, departmentId: v })} options={[{ value: '', label: 'None' }, ...departments.map((d) => ({ value: d.id, label: d.name }))]} />
          <Select label="Role" value={editItem.role || 'EMPLOYEE'} onChange={(v) => setEditItem({ ...editItem, role: v })} options={[
            { value: 'EMPLOYEE', label: 'Employee' },
            { value: 'DEPARTMENT_HEAD', label: 'Department Head' },
            { value: 'ASSET_MANAGER', label: 'Asset Manager' },
            { value: 'ADMIN', label: 'Admin' },
          ]} />
          <Select label="Status" value={editItem.status || 'ACTIVE'} onChange={(v) => setEditItem({ ...editItem, status: v })} options={[{ value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }]} />
          <Button onClick={save} className="w-full justify-center">Save</Button>
        </div>
      </Modal>
    </>
  );
}
