import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { invoicesApi } from '../services/api'
import StatusBadge from '../components/shared/StatusBadge'
import Modal from '../components/shared/Modal'
import InvoiceForm from '../components/invoices/InvoiceForm'

export default function Invoices() {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const [filter, setFilter] = useState('All')

  const load = () => invoicesApi.getAll().then(setInvoices).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleCreate = async (data) => {
    setSaving(true)
    try {
      await invoicesApi.create(data)
      await load()
      setShowCreate(false)
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    await invoicesApi.delete(deleteId)
    setDeleteId(null)
    load()
  }

  const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
  const statuses = ['All', 'Draft', 'Sent', 'Paid', 'Overdue']
  const filtered = filter === 'All' ? invoices : invoices.filter((i) => i.status === filter)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-blue-matte border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-800 mb-1">Invoices</h1>
          <p className="text-sm text-gray-400">{invoices.length} total</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreate(true)}>+ New Invoice</button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all duration-150 ${
              filter === s
                ? 'bg-blue-matte border-blue-matte text-white'
                : 'bg-white border-gray-200 text-gray-500 hover:border-blue-matte hover:text-blue-matte'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <p className="text-gray-300 text-sm mb-4">No invoices found</p>
          <button className="btn-primary" onClick={() => setShowCreate(true)}>Create your first invoice</button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Invoice #</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Client</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Issued</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Due</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wide">Amount</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((inv) => (
                <tr key={inv.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <Link to={`/invoices/${inv.id}`} className="text-sm font-semibold text-blue-matte hover:text-blue-dark">
                      {inv.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{inv.clientName}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{new Date(inv.issuedDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{new Date(inv.dueDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4"><StatusBadge status={inv.status} /></td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-700 text-right">{fmt(inv.total)}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2 justify-end">
                      <Link to={`/invoices/${inv.id}`} className="btn-secondary text-xs px-3 py-1.5">View</Link>
                      <button className="btn-danger text-xs px-3 py-1.5" onClick={() => setDeleteId(inv.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreate && (
        <Modal title="New Invoice" onClose={() => setShowCreate(false)}>
          <InvoiceForm onSubmit={handleCreate} onCancel={() => setShowCreate(false)} loading={saving} />
        </Modal>
      )}

      {deleteId && (
        <Modal title="Delete Invoice" onClose={() => setDeleteId(null)}>
          <p className="text-sm text-gray-600 mb-5">Are you sure you want to delete this invoice? This cannot be undone.</p>
          <div className="flex gap-2 justify-end">
            <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
            <button className="btn-danger" onClick={handleDelete}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
