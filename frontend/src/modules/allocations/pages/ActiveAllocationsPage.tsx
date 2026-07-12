import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { allocationsApi } from '../api';
import { Allocation } from '../../../shared/types';
import { useAuth } from '../../../shared/context/AuthContext';
import { Card, CardHeader, Button, Input, Select, Modal, Badge, LoadingSpinner, formatDate } from '../../../shared/components/ui';

export default function ActiveAllocationsPage() {
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [assets, setAssets] = useState<{ id: string; tag: string; name: string }[]>([]);
  const [employees, setEmployees] = useState<{ id: string; name: string }[]>([]);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAllocate, setShowAllocate] = useState(false);
  const [showReturn, setShowReturn] = useState<Allocation | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const { user, isRole } = useAuth();

  const load = async () => {
    setLoading(true);
    const [a, assets, emps, depts] = await Promise.all([
      allocationsApi.list(), allocationsApi.getAvailableAssets(),
      allocationsApi.getEmployees(), allocationsApi.getDepartments(),
    ]);
    setAllocations(a);
    setAssets(assets);
    setEmployees(emps);
    setDepartments(depts);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const activeAllocations = allocations.filter((a) => a.status === 'ACTIVE' || a.status === 'OVERDUE');

  if (loading) return <LoadingSpinner />;

  return (
    <>
      {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
      <div className="flex justify-end mb-4">
        {isRole('ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD') && (
          <Button onClick={() => { setForm({}); setShowAllocate(true); }}><Plus size={16} /> Allocate Asset</Button>
        )}
      </div>
      <Card>
        <CardHeader title="Active Allocations" subtitle={`${activeAllocations.length} active`} />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-slate-500">
                <th className="px-6 py-3 font-medium">Asset</th>
                <th className="px-6 py-3 font-medium">Employee</th>
                <th className="px-6 py-3 font-medium">Department</th>
                <th className="px-6 py-3 font-medium">Allocated</th>
                <th className="px-6 py-3 font-medium">Expected Return</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeAllocations.map((a) => (
                <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-6 py-3"><span className="font-mono text-brand-700">{a.asset?.tag}</span><p className="text-xs text-slate-500">{a.asset?.name}</p></td>
                  <td className="px-6 py-3">{a.employee?.name || '—'}</td>
                  <td className="px-6 py-3">{a.department?.name || '—'}</td>
                  <td className="px-6 py-3">{formatDate(a.allocatedAt)}</td>
                  <td className="px-6 py-3">{formatDate(a.expectedReturnDate)}</td>
                  <td className="px-6 py-3"><Badge status={a.status} /></td>
                  <td className="px-6 py-3">
                    {(a.employeeId === user?.id || isRole('ADMIN', 'ASSET_MANAGER')) && (
                      <Button variant="ghost" onClick={() => { setShowReturn(a); setForm({}); }}>Return</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={showAllocate} onClose={() => setShowAllocate(false)} title="Allocate Asset">
        <div className="space-y-4">
          <Select label="Asset" value={form.assetId || ''} onChange={(v) => setForm({ ...form, assetId: v })} options={[{ value: '', label: 'Select asset...' }, ...assets.map((a) => ({ value: a.id, label: `${a.tag} — ${a.name}` }))]} />
          <Select label="Employee" value={form.employeeId || ''} onChange={(v) => setForm({ ...form, employeeId: v })} options={[{ value: '', label: 'Select employee...' }, ...employees.map((e) => ({ value: e.id, label: e.name }))]} />
          <Select label="Department" value={form.departmentId || ''} onChange={(v) => setForm({ ...form, departmentId: v })} options={[{ value: '', label: 'Select department...' }, ...departments.map((d) => ({ value: d.id, label: d.name }))]} />
          <Input label="Expected Return Date" type="date" value={form.expectedReturnDate || ''} onChange={(v) => setForm({ ...form, expectedReturnDate: v })} />
          <Button onClick={async () => { try { await allocationsApi.create({ assetId: form.assetId, employeeId: form.employeeId, departmentId: form.departmentId, expectedReturnDate: form.expectedReturnDate || null }); setShowAllocate(false); load(); } catch (e) { setError(e instanceof Error ? e.message : 'Failed'); } }} className="w-full justify-center">Allocate</Button>
        </div>
      </Modal>

      <Modal open={!!showReturn} onClose={() => setShowReturn(null)} title="Return Asset">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Returning: <strong>{showReturn?.asset?.tag}</strong></p>
          <Input label="Condition Check-in Notes" value={form.conditionNotes || ''} onChange={(v) => setForm({ ...form, conditionNotes: v })} />
          <Button onClick={async () => { if (showReturn) { await allocationsApi.return(showReturn.id, { conditionNotes: form.conditionNotes }); setShowReturn(null); load(); } }} className="w-full justify-center">Confirm Return</Button>
        </div>
      </Modal>
    </>
  );
}
