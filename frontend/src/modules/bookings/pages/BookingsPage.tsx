import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { api } from '../../../shared/lib/api';
import { Booking, Asset } from '../../../shared/types';
import {
  Card, CardHeader, Button, Input, Select, Modal, Badge, LoadingSpinner, formatDateTime,
} from '../../../shared/components/ui';

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookableAssets, setBookableAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showReschedule, setShowReschedule] = useState<Booking | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [selectedAsset, setSelectedAsset] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [b, a] = await Promise.all([
        api.get<Booking[]>('/bookings'),
        api.get<Asset[]>('/bookings/bookable-assets'),
      ]);
      setBookings(b);
      setBookableAssets(a);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const assetBookings = selectedAsset
    ? bookings.filter((b) => b.assetId === selectedAsset && b.status !== 'CANCELLED')
    : [];

  const handleCreate = async () => {
    setError('');
    try {
      await api.post('/bookings', {
        assetId: form.assetId,
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
        notes: form.notes,
      });
      setShowCreate(false);
      setForm({});
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    }
  };

  const handleCancel = async (id: string) => {
    await api.put(`/bookings/${id}/cancel`, {});
    load();
  };

  const handleReschedule = async () => {
    if (!showReschedule) return;
    setError('');
    try {
      await api.put(`/bookings/${showReschedule.id}/reschedule`, {
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
      });
      setShowReschedule(null);
      setForm({});
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reschedule failed');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Resource Booking</h1>
          <p className="text-slate-500">Book shared resources by time slot</p>
        </div>
        <Button onClick={() => { setForm({}); setShowCreate(true); }}>
          <Plus size={16} /> New Booking
        </Button>
      </div>

      {error && <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader title="Bookable Resources" />
          <div className="divide-y divide-slate-100">
            {bookableAssets.map((a) => (
              <button
                key={a.id}
                onClick={() => setSelectedAsset(a.id)}
                className={`w-full text-left px-6 py-3 hover:bg-slate-50 transition-colors ${selectedAsset === a.id ? 'bg-brand-50 border-l-2 border-brand-600' : ''}`}
              >
                <p className="font-medium text-sm">{a.name}</p>
                <p className="text-xs text-slate-500">{a.tag} · {a.location}</p>
              </button>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            title={selectedAsset ? bookableAssets.find((a) => a.id === selectedAsset)?.name || 'Calendar' : 'All Bookings'}
            subtitle="Overlapping bookings are automatically rejected"
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-slate-500">
                  <th className="px-6 py-3 font-medium">Resource</th>
                  <th className="px-6 py-3 font-medium">Booked By</th>
                  <th className="px-6 py-3 font-medium">Start</th>
                  <th className="px-6 py-3 font-medium">End</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(selectedAsset ? assetBookings : bookings).map((b) => (
                  <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-6 py-3">
                      <span className="font-medium">{b.asset?.name}</span>
                      <p className="text-xs text-slate-500">{b.asset?.tag}</p>
                    </td>
                    <td className="px-6 py-3">{b.user?.name}</td>
                    <td className="px-6 py-3">{formatDateTime(b.startTime)}</td>
                    <td className="px-6 py-3">{formatDateTime(b.endTime)}</td>
                    <td className="px-6 py-3"><Badge status={b.status} /></td>
                    <td className="px-6 py-3">
                      {b.status === 'UPCOMING' && (
                        <div className="flex gap-1">
                          <Button variant="ghost" onClick={() => { setShowReschedule(b); setForm({ startTime: b.startTime.slice(0, 16), endTime: b.endTime.slice(0, 16) }); }}>Reschedule</Button>
                          <Button variant="ghost" onClick={() => handleCancel(b.id)}><X size={14} /></Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Booking">
        <div className="space-y-4">
          <Select label="Resource" value={form.assetId || ''} onChange={(v) => setForm({ ...form, assetId: v })} options={[{ value: '', label: 'Select...' }, ...bookableAssets.map((a) => ({ value: a.id, label: `${a.name} (${a.tag})` }))]} />
          <Input label="Start Time" type="datetime-local" value={form.startTime || ''} onChange={(v) => setForm({ ...form, startTime: v })} />
          <Input label="End Time" type="datetime-local" value={form.endTime || ''} onChange={(v) => setForm({ ...form, endTime: v })} />
          <Input label="Notes" value={form.notes || ''} onChange={(v) => setForm({ ...form, notes: v })} />
          <Button onClick={handleCreate} className="w-full justify-center">Book Resource</Button>
        </div>
      </Modal>

      <Modal open={!!showReschedule} onClose={() => setShowReschedule(null)} title="Reschedule Booking">
        <div className="space-y-4">
          <Input label="Start Time" type="datetime-local" value={form.startTime || ''} onChange={(v) => setForm({ ...form, startTime: v })} />
          <Input label="End Time" type="datetime-local" value={form.endTime || ''} onChange={(v) => setForm({ ...form, endTime: v })} />
          <Button onClick={handleReschedule} className="w-full justify-center">Reschedule</Button>
        </div>
      </Modal>
    </div>
  );
}

