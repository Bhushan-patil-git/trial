import { useEffect, useState } from 'react';
import { Check, X, Play, CheckCircle } from 'lucide-react';
import { maintenanceApi } from '../api';
import { MaintenanceRequest } from '../../../shared/types';
import { useAuth } from '../../../shared/context/AuthContext';
import { Card, CardHeader, Button, Badge, LoadingSpinner, formatDate } from '../../../shared/components/ui';

export default function MaintenanceListPage() {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const { isRole } = useAuth();

  const load = () => maintenanceApi.list().then(setRequests).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <Card>
      <CardHeader title="Maintenance Requests" subtitle={`${requests.length} total`} />
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-left text-slate-500">
              <th className="px-6 py-3 font-medium">Asset</th>
              <th className="px-6 py-3 font-medium">Description</th>
              <th className="px-6 py-3 font-medium">Raised By</th>
              <th className="px-6 py-3 font-medium">Priority</th>
              <th className="px-6 py-3 font-medium">Status</th>
              <th className="px-6 py-3 font-medium">Date</th>
              <th className="px-6 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                <td className="px-6 py-3"><span className="font-mono text-brand-700">{r.asset?.tag}</span><p className="text-xs text-slate-500">{r.asset?.name}</p></td>
                <td className="px-6 py-3 max-w-xs truncate">{r.description}</td>
                <td className="px-6 py-3">{r.raisedBy?.name}</td>
                <td className="px-6 py-3"><Badge status={r.priority} /></td>
                <td className="px-6 py-3"><Badge status={r.status} /></td>
                <td className="px-6 py-3">{formatDate(r.createdAt)}</td>
                <td className="px-6 py-3">
                  {isRole('ADMIN', 'ASSET_MANAGER') && (
                    <div className="flex gap-1 flex-wrap">
                      {r.status === 'PENDING' && (<><Button variant="ghost" onClick={async () => { await maintenanceApi.approve(r.id); load(); }}><Check size={14} /></Button><Button variant="ghost" onClick={async () => { await maintenanceApi.reject(r.id); load(); }}><X size={14} /></Button></>)}
                      {(r.status === 'APPROVED' || r.status === 'TECHNICIAN_ASSIGNED') && <Button variant="ghost" onClick={async () => { await maintenanceApi.start(r.id); load(); }}><Play size={14} /></Button>}
                      {r.status === 'IN_PROGRESS' && <Button variant="ghost" onClick={async () => { await maintenanceApi.resolve(r.id, { resolutionNotes: 'Issue resolved' }); load(); }}><CheckCircle size={14} /></Button>}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
