import { useEffect, useState } from 'react'
import { clientsApi } from '../../services/api'

const emptyLine = { description: '', quantity: 1, rate: 0 }
const today = () => new Date().toISOString().split('T')[0]
const in30 = () => { const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().split('T')[0] }

const emptyForm = {
  invoiceNumber: `INV-${String(Date.now()).slice(-4)}`,
  clientId: '',
  issuedDate: today(),
  dueDate: in30(),
  status: 'Draft',
  notes: '',
  lineItems: [{ ...emptyLine }],
}

export default function InvoiceForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(initial ? {
    ...initial,
    issuedDate: initial.issuedDate?.split('T')[0],
    dueDate: initial.dueDate?.split('T')[0],
    clientId: String(initial.clientId),
  } : emptyForm)
  const [clients, setClients] = useState([])

  useEffect(() => { clientsApi.getAll().then(setClients) }, [])

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const setLine = (i, k) => (e) => setForm((f) => {
    const lines = [...f.lineItems]
    lines[i] = { ...lines[i], [k]: k === 'description' ? e.target.value : Number(e.target.value) }
    return { ...f, lineItems: lines }
  })
  const addLine = () => setForm((f) => ({ ...f, lineItems: [...f.lineItems, { ...emptyLine }] }))
  const removeLine = (i) => setForm((f) => ({ ...f, lineItems: f.lineItems.filter((_, idx) => idx !== i) }))

  const total = form.lineItems.reduce((s, l) => s + (l.quantity * l.rate), 0)
  const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ ...form, clientId: Number(form.clientId) })
  }

  return (
    <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="form-label">Invoice Number *</label>
          <input className="form-input" value={form.invoiceNumber} onChange={set('invoiceNumber')} required />
        </div>
        <div>
          <label className="form-label">Client *</label>
          <select className="form-input" value={form.clientId} onChange={set('clientId')} required>
            <option value="">Select client...</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name} {c.company ? `— ${c.company}` : ''}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-3">
        <div>
          <label className="form-label">Issued Date</label>
          <input className="form-input" type="date" value={form.issuedDate} onChange={set('issuedDate')} />
        </div>
        <div>
          <label className="form-label">Due Date</label>
          <input className="form-input" type="date" value={form.dueDate} onChange={set('dueDate')} />
        </div>
        <div>
          <label className="form-label">Status</label>
          <select className="form-input" value={form.status} onChange={set('status')}>
            {['Draft', 'Sent', 'Paid', 'Overdue'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Line Items */}
      <div className="mb-3">
        <label className="form-label">Line Items</label>
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-3 py-2 text-left text-xs text-gray-400 font-semibold">Description</th>
                <th className="px-3 py-2 text-right text-xs text-gray-400 font-semibold w-20">Qty</th>
                <th className="px-3 py-2 text-right text-xs text-gray-400 font-semibold w-28">Rate</th>
                <th className="px-3 py-2 text-right text-xs text-gray-400 font-semibold w-28">Total</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {form.lineItems.map((li, i) => (
                <tr key={i} className="border-b border-gray-50 last:border-0">
                  <td className="px-2 py-1.5">
                    <input className="form-input text-xs py-1.5" placeholder="Description" value={li.description} onChange={setLine(i, 'description')} required />
                  </td>
                  <td className="px-2 py-1.5">
                    <input className="form-input text-xs py-1.5 text-right" type="number" min="0.01" step="0.01" value={li.quantity} onChange={setLine(i, 'quantity')} />
                  </td>
                  <td className="px-2 py-1.5">
                    <input className="form-input text-xs py-1.5 text-right" type="number" min="0" step="0.01" value={li.rate} onChange={setLine(i, 'rate')} />
                  </td>
                  <td className="px-3 py-1.5 text-right text-xs font-semibold text-gray-600">
                    {fmt(li.quantity * li.rate)}
                  </td>
                  <td className="px-2 py-1.5">
                    {form.lineItems.length > 1 && (
                      <button type="button" onClick={() => removeLine(i)} className="text-gray-300 hover:text-rose-matte transition-colors">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-t border-gray-100">
            <button type="button" onClick={addLine} className="text-xs text-blue-matte hover:text-blue-dark font-medium">+ Add line</button>
            <span className="text-sm font-bold text-gray-700">Total: {fmt(total)}</span>
          </div>
        </div>
      </div>

      <div className="mb-5">
        <label className="form-label">Notes</label>
        <textarea className="form-input resize-y" rows={2} value={form.notes} onChange={set('notes')} placeholder="Payment terms, additional notes..." />
      </div>

      <div className="flex gap-2 justify-end">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Invoice'}
        </button>
      </div>
    </form>
  )
}
