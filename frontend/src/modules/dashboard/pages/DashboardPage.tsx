import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, Wrench, Calendar, ArrowLeftRight, AlertTriangle, Plus,
} from 'lucide-react';
import { dashboardApi } from '../api';
import { DashboardData } from '../../../shared/types';
import { useAuth } from '../../../shared/context/AuthContext';
import { Card, Badge, LoadingSpinner, formatDate, Button } from '../../../shared/components/ui';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, isRole } = useAuth();

  useEffect(() => {
    dashboardApi.get()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-red-600">Failed to load dashboard</div>;

  const kpis = [
    { label: 'Assets Available', value: data.kpis.assetsAvailable, icon: Package, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Assets Allocated', value: data.kpis.assetsAllocated, icon: Package, color: 'text-blue-600 bg-blue-50' },
    { label: 'Maintenance Today', value: data.kpis.maintenanceToday, icon: Wrench, color: 'text-amber-600 bg-amber-50' },
    { label: 'Active Bookings', value: data.kpis.activeBookings, icon: Calendar, color: 'text-purple-600 bg-purple-50' },
    { label: 'Pending Transfers', value: data.kpis.pendingTransfers, icon: ArrowLeftRight, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Overdue Returns', value: data.kpis.overdueReturnsCount, icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Welcome back, {user?.name}</p>
        </div>
        <div className="flex gap-2">
          {isRole('ADMIN', 'ASSET_MANAGER') && (
            <Link to="/assets/register"><Button><Plus size={16} /> Register Asset</Button></Link>
          )}
          <Link to="/bookings"><Button variant="secondary"><Calendar size={16} /> Book Resource</Button></Link>
          <Link to="/maintenance/new"><Button variant="secondary"><Wrench size={16} /> Raise Request</Button></Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="p-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${kpi.color}`}>
              <kpi.icon size={20} />
            </div>
            <p className="text-2xl font-bold text-slate-900">{kpi.value}</p>
            <p className="text-xs text-slate-500 mt-1">{kpi.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {data.overdueReturns.length > 0 && (
          <Card>
            <div className="px-6 py-4 border-b border-red-100 bg-red-50 rounded-t-xl">
              <h2 className="font-semibold text-red-800 flex items-center gap-2">
                <AlertTriangle size={18} /> Overdue Returns
              </h2>
            </div>
            <div className="divide-y divide-slate-100">
              {data.overdueReturns.map((a) => (
                <div key={a.id} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{a.asset?.name} ({a.asset?.tag})</p>
                    <p className="text-xs text-slate-500">Held by {a.employee?.name}</p>
                  </div>
                  <div className="text-right">
                    <Badge status="OVERDUE" />
                    <p className="text-xs text-red-600 mt-1">Due {formatDate(a.expectedReturnDate)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card>
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold">Upcoming Returns</h2>
          </div>
          {data.upcomingReturns.length === 0 ? (
            <p className="px-6 py-8 text-sm text-slate-500 text-center">No upcoming returns</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.upcomingReturns.map((a) => (
                <div key={a.id} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{a.asset?.name} ({a.asset?.tag})</p>
                    <p className="text-xs text-slate-500">{a.employee?.name}</p>
                  </div>
                  <p className="text-xs text-slate-600">{formatDate(a.expectedReturnDate)}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold">Recent Maintenance</h2>
          </div>
          {data.recentMaintenance.length === 0 ? (
            <p className="px-6 py-8 text-sm text-slate-500 text-center">No pending maintenance</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentMaintenance.map((m) => (
                <div key={m.id} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{m.asset?.tag} — {m.asset?.name}</p>
                    <p className="text-xs text-slate-500">By {m.raisedBy?.name}</p>
                  </div>
                  <Badge status={m.status} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

