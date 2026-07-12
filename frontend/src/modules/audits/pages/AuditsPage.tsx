import { useEffect, useState } from 'react';
import { Plus, Play, Lock } from 'lucide-react';
import { api } from '../../../shared/lib/api';
import { AuditCycle, User, AuditResult } from '../../../shared/types';
import { useAuth } from '../../../shared/context/AuthContext';
import {
  Card, CardHeader, Button, Input, Select, Modal, Badge, LoadingSpinner, formatDate,
} from '../../../shared/components/ui';

export default function AuditsPage() {
  const [cycles, setCycles] = useState<AuditCycle[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedCycle, setSelectedCycle] = useState<AuditCycle | null>(null);
  const [discrepancies, setDiscrepancies] = useState<AuditResult[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const { isRole } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const [c, e] = await Promise.all([
        api.get<AuditCycle[]>('/audits'),
        api.get<User[]>('/organization/employees'),
      ]);
      setCycles(c);
      setEmployees(e);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    const auditorIds = form.auditorIds ? form.auditorIds.split(',').filter(Boolean) : [];
    await api.post('/audits', {
      name: form.name,
      scope: form.scope,
      startDate: form.startDate,
      endDate: form.endDate,
      auditorIds,
    });
    setShowCreate(false);
    setForm({});
    load();
  };

  const startCycle = async (id: string) => {
    await api.put(`/audits/${id}/start`, {});
    load();
  };

  const closeCycle = async (id: string) => {
    await api.put(`/audits/${id}/close`, {});
    load();
  };

  const viewCycle = async (cycle: AuditCycle) => {
    const detail = await api.get<AuditCycle>(`/audits/${cycle.id}`);
    setSelectedCycle(detail);
    const disc = await api.get<AuditResult[]>(`/audits/${cycle.id}/discrepancy-report`);
    setDiscrepancies(disc);
  };

  const markResult = async (assetId: string, status: string) => {
    if (!selectedCycle) return;
    await api.put(`/audits/${selectedCycle.id}/results/${assetId}`, { status });
    viewCycle(selectedCycle);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Asset Audits</h1>
          <p className="text-slate-500">Run structured verification cycles</p>
        </div>
        {isRole('ADMIN') && (
          <Button onClick={() => { setForm({}); setShowCreate(true); }}>
            <Plus size={16} /> Create Audit Cycle
          </Button>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Audit Cycles" />
          <div className="divide-y divide-slate-100">
            {cycles.map((c) => (
              <div key={c.id} className="px-6 py-4">
                <div className="flex items-center justify-between mb-2">
                  <button onClick={() => viewCycle(c)} className="font-medium text-sm hover:text-brand-600">
                    {c.name}
                  </button>
                  <Badge status={c.status} />
                </div>
                <p className="text-xs text-slate-500">Scope: {c.scope}</p>
                <p className="text-xs text-slate-500">{formatDate(c.startDate)} — {formatDate(c.endDate)}</p>
                <p className="text-xs text-slate-500 mt-1">
                  Auditors: {c.assignments.map((a) => a.auditor.name).join(', ')}
                </p>
                {isRole('ADMIN') && (
                  <div className="flex gap-2 mt-2">
                    {c.status === 'DRAFT' && (
                      <Button variant="secondary" onClick={() => startCycle(c.id)}><Play size={14} /> Start</Button>
                    )}
                    {c.status === 'IN_PROGRESS' && (
                      <Button variant="secondary" onClick={() => closeCycle(c.id)}><Lock size={14} /> Close Cycle</Button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>

        {selectedCycle && (
          <Card>
            <CardHeader title={`Audit: ${selectedCycle.name}`} subtitle={`${selectedCycle.results?.length || 0} assets`} />
            {discrepancies.length > 0 && (
              <div className="px-6 py-3 bg-red-50 border-b border-red-100">
                <p className="text-sm font-medium text-red-800">{discrepancies.length} discrepancies found</p>
              </div>
            )}
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
              {selectedCycle.results?.map((r) => (
                <div key={r.id} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{r.asset?.tag} — {r.asset?.name}</p>
                  </div>
                  <div className="flex gap-1">
                    {r.status ? <Badge status={r.status} /> : (
                      <>
                        <Button variant="ghost" onClick={() => markResult(r.assetId, 'VERIFIED')}>✓</Button>
                        <Button variant="ghost" onClick={() => markResult(r.assetId, 'MISSING')}>Missing</Button>
                        <Button variant="ghost" onClick={() => markResult(r.assetId, 'DAMAGED')}>Damaged</Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Audit Cycle">
        <div className="space-y-4">
          <Input label="Cycle Name" value={form.name || ''} onChange={(v) => setForm({ ...form, name: v })} />
          <Input label="Scope (department/location)" value={form.scope || ''} onChange={(v) => setForm({ ...form, scope: v })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={form.startDate || ''} onChange={(v) => setForm({ ...form, startDate: v })} />
            <Input label="End Date" type="date" value={form.endDate || ''} onChange={(v) => setForm({ ...form, endDate: v })} />
          </div>
          <Select
            label="Assign Auditor"
            value={form.auditorIds || ''}
            onChange={(v) => setForm({ ...form, auditorIds: v })}
            options={[{ value: '', label: 'Select auditor...' }, ...employees.map((e) => ({ value: e.id, label: e.name }))]}
          />
          <Button onClick={handleCreate} className="w-full justify-center">Create Cycle</Button>
        </div>
      </Modal>
    </div>
  );
}

