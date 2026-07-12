import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { allocationsApi } from '../api';
import { TransferRequest, Allocation } from '../../../shared/types';
import { useAuth } from '../../../shared/context/AuthContext';
import { Card, CardHeader, Button, Input, Select, Modal, Badge, LoadingSpinner } from '../../../shared/components/ui';

export default function TransfersPage() {
  const [transfers, setTransfers] = useState<TransferRequest[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [employees, setEmployees] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTransfer, setShowTransfer] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const { user, isRole } = useAuth();

  const load = async () => {
    setLoading(true);
    const [t, a, e] = await Promise.all([allocationsApi.listTransfers(), allocationsApi.list(), allocationsApi.getEmployees()]);
    setTransfers(t);
    setAllocations(a);
    setEmployees(e);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const myAllocations = allocations.filter((a) => (a.status === 'ACTIVE' || a.status === 'OVERDUE') && a.employeeId === user?.id);

  if (loading) return <LoadingSpinner />;

  return (
    <>
      {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
      <div className="flex justify-end mb-4">
        <Button variant="secondary" onClick={() => { setForm({}); setShowTransfer(true); }}>Request Transfer</Button>
      </div>
      <Card>
        <CardHeader title="Transfer Requests" />
        <div className="divide-y divide-slate-100">
          {transfers.length === 0 ? (
            <p className="px-6 py-12 text-center text-slate-500">No transfer requests</p>
          ) : transfers.map((t) => (
            <div key={t.id} className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{t.asset?.tag} — {t.asset?.name}</p>
                <p className="text-xs text-slate-500">{t.fromUser?.name} → {t.toUser?.name}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge status={t.status} />
                {t.status === 'REQUESTED' && isRole('ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD') && (
                  <div className="flex gap-2">
                    <Button onClick={async () => { await allocationsApi.approveTransfer(t.id); load(); }}><Check size={16} /> Approve</Button>
                    <Button variant="danger" onClick={async () => { await allocationsApi.rejectTransfer(t.id); load(); }}><X size={16} /> Reject</Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={showTransfer} onClose={() => setShowTransfer(false)} title="Request Transfer">
        <div className="space-y-4">
          <Select label="Asset (must be held by you)" value={form.assetId || ''} onChange={(v) => setForm({ ...form, assetId: v })} options={[{ value: '', label: 'Select...' }, ...myAllocations.map((a) => ({ value: a.assetId, label: `${a.asset?.tag} — ${a.asset?.name}` }))]} />
          <Select label="Transfer To" value={form.toUserId || ''} onChange={(v) => setForm({ ...form, toUserId: v })} options={[{ value: '', label: 'Select employee...' }, ...employees.filter((e) => e.id !== user?.id).map((e) => ({ value: e.id, label: e.name }))]} />
          <Input label="Notes" value={form.notes || ''} onChange={(v) => setForm({ ...form, notes: v })} />
          <Button onClick={async () => { try { await allocationsApi.requestTransfer({ assetId: form.assetId, toUserId: form.toUserId, notes: form.notes }); setShowTransfer(false); load(); } catch (e) { setError(e instanceof Error ? e.message : 'Failed'); } }} className="w-full justify-center">Submit Transfer Request</Button>
        </div>
      </Modal>
    </>
  );
}
