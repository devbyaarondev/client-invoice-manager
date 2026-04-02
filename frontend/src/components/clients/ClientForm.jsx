import { useState } from 'react'

const empty = { name: '', company: '', email: '', phone: '', address: '' }

export default function ClientForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(initial ?? empty)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="form-label">Name *</label>
          <input className="form-input" value={form.name} onChange={set('name')} required placeholder="Jane Smith" />
        </div>
        <div>
          <label className="form-label">Company</label>
          <input className="form-input" value={form.company} onChange={set('company')} placeholder="Acme Corp" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="form-label">Email *</label>
          <input className="form-input" type="email" value={form.email} onChange={set('email')} required placeholder="jane@acme.com" />
        </div>
        <div>
          <label className="form-label">Phone</label>
          <input className="form-input" value={form.phone} onChange={set('phone')} placeholder="(555) 000-0000" />
        </div>
      </div>
      <div className="mb-5">
        <label className="form-label">Address</label>
        <input className="form-input" value={form.address} onChange={set('address')} placeholder="123 Main St, City, State" />
      </div>
      <div className="flex gap-2 justify-end">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : 'Save Client'}
        </button>
      </div>
    </form>
  )
}
