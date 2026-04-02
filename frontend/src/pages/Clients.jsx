import { useEffect, useState } from 'react'
import { clientsApi } from '../services/api'
import Modal from '../components/shared/Modal'
import ClientForm from '../components/clients/ClientForm'

export default function Clients() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modal, setModal] = useState(null) // null | 'create' | { edit: client }
  const [deleteId, setDeleteId] = useState(null)

  const load = () => clientsApi.getAll().then(setClients).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleCreate = async (data) => {
    setSaving(true)
    try {
      await clientsApi.create(data)
      await load()
      setModal(null)
    } finally { setSaving(false) }
  }

  const handleUpdate = async (data) => {
    setSaving(true)
    try {
      await clientsApi.update(modal.edit.id, data)
      await load()
      setModal(null)
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    await clientsApi.delete(deleteId)
    setDeleteId(null)
    load()
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-blue-matte border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-800 mb-1">Clients</h1>
          <p className="text-sm text-gray-400">{clients.length} client{clients.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={() => setModal('create')}>+ Add Client</button>
      </div>

      {clients.length === 0 ? (
        <div className="card p-16 text-center">
          <p className="text-gray-300 text-sm mb-4">No clients yet</p>
          <button className="btn-primary" onClick={() => setModal('create')}>Add your first client</button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-50">
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Company</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Email</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Invoices</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-semibold text-gray-700">{c.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{c.company || '—'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{c.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{c.phone || '—'}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-light text-blue-dark">
                      {c.invoiceCount}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <button className="btn-secondary text-xs px-3 py-1.5" onClick={() => setModal({ edit: c })}>Edit</button>
                      <button className="btn-danger text-xs px-3 py-1.5" onClick={() => setDeleteId(c.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      {modal === 'create' && (
        <Modal title="Add Client" onClose={() => setModal(null)}>
          <ClientForm onSubmit={handleCreate} onCancel={() => setModal(null)} loading={saving} />
        </Modal>
      )}

      {/* Edit Modal */}
      {modal?.edit && (
        <Modal title="Edit Client" onClose={() => setModal(null)}>
          <ClientForm initial={modal.edit} onSubmit={handleUpdate} onCancel={() => setModal(null)} loading={saving} />
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <Modal title="Delete Client" onClose={() => setDeleteId(null)}>
          <p className="text-sm text-gray-600 mb-5">Are you sure you want to delete this client? All associated invoices will also be deleted.</p>
          <div className="flex gap-2 justify-end">
            <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
            <button className="btn-danger" onClick={handleDelete}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
