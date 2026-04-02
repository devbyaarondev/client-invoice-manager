const BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) throw new Error(`API error: ${res.status}`)
  if (res.status === 204) return null
  return res.json()
}

// Clients
export const clientsApi = {
  getAll: () => request('/clients'),
  getById: (id) => request(`/clients/${id}`),
  create: (data) => request('/clients', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/clients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/clients/${id}`, { method: 'DELETE' }),
}

// Invoices
export const invoicesApi = {
  getAll: () => request('/invoices'),
  getById: (id) => request(`/invoices/${id}`),
  getDashboard: () => request('/invoices/dashboard'),
  create: (data) => request('/invoices', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/invoices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/invoices/${id}`, { method: 'DELETE' }),
  addNote: (id, content) => request(`/invoices/${id}/notes`, { method: 'POST', body: JSON.stringify({ content }) }),
  deleteNote: (invoiceId, noteId) => request(`/invoices/${invoiceId}/notes/${noteId}`, { method: 'DELETE' }),
}
