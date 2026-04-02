import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { invoicesApi } from '../services/api'
import StatusBadge from '../components/shared/StatusBadge'
import Modal from '../components/shared/Modal'
import InvoiceForm from '../components/invoices/InvoiceForm'

export default function InvoiceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [invoice, setInvoice] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [note, setNote] = useState('')
  const [addingNote, setAddingNote] = useState(false)

  const load = () => invoicesApi.getById(id).then(setInvoice).finally(() => setLoading(false))
  useEffect(() => { load() }, [id])

  const handleUpdate = async (data) => {
    setSaving(true)
    try { await invoicesApi.update(id, data); await load(); setShowEdit(false) }
    finally { setSaving(false) }
  }

  const handleAddNote = async () => {
    if (!note.trim()) return
    setAddingNote(true)
    try { await invoicesApi.addNote(id, note.trim()); setNote(''); await load() }
    finally { setAddingNote(false) }
  }

  const handleDeleteNote = async (noteId) => {
    await invoicesApi.deleteNote(id, noteId)
    load()
  }

  const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-blue-matte border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!invoice) return (
    <div className="text-center py-20">
      <p className="text-gray-400 mb-4">Invoice not found</p>
      <Link to="/invoices" className="btn-primary">Back to Invoices</Link>
    </div>
  )

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link to="/invoices" className="text-gray-400 hover:text-gray-600 transition-colors">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M11 4L6 9l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="font-display font-bold text-2xl text-gray-800">{invoice.invoiceNumber}</h1>
            <StatusBadge status={invoice.status} />
          </div>
          <p className="text-sm text-gray-400 mt-0.5">{invoice.clientName} {invoice.clientCompany ? `— ${invoice.clientCompany}` : ''}</p>
        </div>
        <button className="btn-secondary" onClick={() => setShowEdit(true)}>Edit Invoice</button>
      </div>

      {/* Invoice Card */}
      <div className="card p-6 mb-5">
        <div className="grid grid-cols-3 gap-6 mb-6 pb-6 border-b border-gray-100">
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Issued</p>
            <p className="text-sm font-medium text-gray-700">{new Date(invoice.issuedDate).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Due</p>
            <p className="text-sm font-medium text-gray-700">{new Date(invoice.dueDate).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Total</p>
            <p className="text-lg font-bold text-gray-800">{fmt(invoice.total)}</p>
          </div>
        </div>

        {/* Line Items */}
        <table className="w-full text-sm mb-4">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="pb-2 text-left text-xs text-gray-400 font-semibold uppercase tracking-wide">Description</th>
              <th className="pb-2 text-right text-xs text-gray-400 font-semibold uppercase tracking-wide">Qty</th>
              <th className="pb-2 text-right text-xs text-gray-400 font-semibold uppercase tracking-wide">Rate</th>
              <th className="pb-2 text-right text-xs text-gray-400 font-semibold uppercase tracking-wide">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((li) => (
              <tr key={li.id} className="border-b border-gray-50 last:border-0">
                <td className="py-3 text-gray-700">{li.description}</td>
                <td className="py-3 text-right text-gray-500">{li.quantity}</td>
                <td className="py-3 text-right text-gray-500">{fmt(li.rate)}</td>
                <td className="py-3 text-right font-semibold text-gray-700">{fmt(li.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end pt-2 border-t border-gray-100">
          <div className="text-right">
            <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">Total Due</p>
            <p className="text-2xl font-bold text-gray-800">{fmt(invoice.total)}</p>
          </div>
        </div>

        {invoice.notes && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Notes</p>
            <p className="text-sm text-gray-600">{invoice.notes}</p>
          </div>
        )}
      </div>

      {/* Notes / Comments */}
      <div className="card p-6">
        <h2 className="font-display font-semibold text-sm text-gray-700 mb-4">Comments & Notes</h2>

        {invoice.invoiceNotes.length === 0 && (
          <p className="text-sm text-gray-300 mb-4">No notes yet</p>
        )}

        <div className="space-y-3 mb-4">
          {invoice.invoiceNotes.map((n) => (
            <div key={n.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
              <div className="w-7 h-7 rounded-full bg-blue-light flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-blue-matte">A</span>
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-700">{n.content}</p>
                <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              <button onClick={() => handleDeleteNote(n.id)} className="text-gray-300 hover:text-rose-matte transition-colors mt-1">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            className="form-input flex-1"
            placeholder="Add a note or comment..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
          />
          <button className="btn-primary px-5" onClick={handleAddNote} disabled={addingNote || !note.trim()}>
            {addingNote ? '...' : 'Add'}
          </button>
        </div>
      </div>

      {showEdit && (
        <Modal title="Edit Invoice" onClose={() => setShowEdit(false)}>
          <InvoiceForm initial={invoice} onSubmit={handleUpdate} onCancel={() => setShowEdit(false)} loading={saving} />
        </Modal>
      )}
    </div>
  )
}
