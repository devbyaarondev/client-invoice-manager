import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { invoicesApi } from '../services/api'
import StatusBadge from '../components/shared/StatusBadge'

function StatCard({ label, value, accent }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">{label}</p>
      <p className={`font-display font-bold text-2xl ${accent ?? 'text-gray-800'}`}>{value}</p>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([invoicesApi.getDashboard(), invoicesApi.getAll()])
      .then(([s, inv]) => {
        setStats(s)
        setInvoices(inv.slice(0, 6))
      })
      .finally(() => setLoading(false))
  }, [])

  const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n ?? 0)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-blue-matte border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl text-gray-800 mb-1">Dashboard</h1>
        <p className="text-sm text-gray-400">Overview of your freelance business</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Billed" value={fmt(stats?.totalBilled)} />
        <StatCard label="Total Paid" value={fmt(stats?.totalPaid)} accent="text-emerald-500" />
        <StatCard label="Outstanding" value={fmt(stats?.totalOutstanding)} accent="text-blue-matte" />
        <StatCard label="Overdue" value={stats?.overdueCount ?? 0} accent={stats?.overdueCount > 0 ? 'text-rose-matte' : 'text-gray-800'} />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard label="Total Clients" value={stats?.totalClients ?? 0} />
        <StatCard label="Total Invoices" value={stats?.totalInvoices ?? 0} />
      </div>

      {/* Recent Invoices */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-display font-semibold text-sm text-gray-700">Recent Invoices</h2>
          <Link to="/invoices" className="text-xs text-blue-matte hover:text-blue-dark font-medium">View all</Link>
        </div>
        {invoices.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-300 text-sm">No invoices yet</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Invoice</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Client</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Due</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-3.5">
                    <Link to={`/invoices/${inv.id}`} className="text-sm font-medium text-blue-matte hover:text-blue-dark">
                      {inv.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-3.5 text-sm text-gray-600">{inv.clientName}</td>
                  <td className="px-6 py-3.5 text-sm text-gray-400">
                    {new Date(inv.dueDate).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-3.5"><StatusBadge status={inv.status} /></td>
                  <td className="px-6 py-3.5 text-sm font-semibold text-gray-700 text-right">{fmt(inv.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
