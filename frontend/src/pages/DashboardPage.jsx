import { useEffect, useState } from 'react';
import api from '../api/apiClient';
import StatCard from '../components/StatCard';

const currency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(
    Number(value || 0)
  );

export default function DashboardPage() {
  const [stats, setStats] = useState({
    revenue: 0,
    pending: 0,
    overdue: 0,
    totalClients: 0,
    recentInvoices: [],
  });
  const [seedMessage, setSeedMessage] = useState('');
  const [seedLoading, setSeedLoading] = useState(false);

  const loadData = async () => {
    const { data } = await api.get('/dashboard');
    setStats(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const seedDemoData = async () => {
    setSeedLoading(true);
    setSeedMessage('');
    try {
      const { data } = await api.post('/seed/demo');
      setSeedMessage(data.message || 'Demo data added.');
      await loadData();
    } catch (error) {
      setSeedMessage(error.response?.data?.message || 'Unable to seed demo data.');
    } finally {
      setSeedLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Business Dashboard</h1>
        <button className="btn-secondary" type="button" onClick={seedDemoData} disabled={seedLoading}>
          {seedLoading ? 'Adding Demo Data...' : 'Add Demo Data'}
        </button>
      </div>
      {seedMessage && <p className="text-sm text-slate-600">{seedMessage}</p>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Revenue" value={currency(stats.revenue)} />
        <StatCard label="Pending Amount" value={currency(stats.pending)} />
        <StatCard label="Overdue Amount" value={currency(stats.overdue)} />
        <StatCard label="Total Clients" value={stats.totalClients} />
      </div>

      <div className="card overflow-x-auto">
        <h2 className="mb-3 text-lg font-semibold">Recent Invoices</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="py-2">Invoice</th>
              <th className="py-2">Status</th>
              <th className="py-2">Total</th>
              <th className="py-2">Balance</th>
              <th className="py-2">Due</th>
            </tr>
          </thead>
          <tbody>
            {stats.recentInvoices.map((invoice) => (
              <tr key={invoice.id} className="border-t border-slate-100">
                <td className="py-2 font-medium">{invoice.invoice_number}</td>
                <td className="py-2">{invoice.status}</td>
                <td className="py-2">{currency(invoice.total_amount)}</td>
                <td className="py-2">{currency(invoice.total_amount - invoice.paid_amount)}</td>
                <td className="py-2">{invoice.due_date}</td>
              </tr>
            ))}
            {stats.recentInvoices.length === 0 && (
              <tr>
                <td className="py-3 text-slate-500" colSpan={5}>
                  No invoices yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
