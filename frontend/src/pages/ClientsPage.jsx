import { useEffect, useState } from 'react';
import api from '../api/apiClient';

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
  billingAddress: '',
};

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const loadClients = async () => {
    const { data } = await api.get('/clients');
    setClients(data.clients || []);
  };

  useEffect(() => {
    loadClients();
  }, []);

  const submitClient = async (event) => {
    event.preventDefault();
    if (editingId) {
      await api.put(`/clients/${editingId}`, form);
    } else {
      await api.post('/clients', form);
    }
    setForm(emptyForm);
    setEditingId(null);
    await loadClients();
  };

  const startEdit = (client) => {
    setEditingId(client.id);
    setForm({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      company: client.company || '',
      billingAddress: client.billing_address || '',
    });
  };

  const deleteClient = async (id) => {
    await api.delete(`/clients/${id}`);
    if (editingId === id) {
      setForm(emptyForm);
      setEditingId(null);
    }
    await loadClients();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Client Management</h1>

      <form className="card grid grid-cols-1 gap-3 md:grid-cols-2" onSubmit={submitClient}>
        <input
          className="input"
          placeholder="Client Name"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          required
        />
        <input
          className="input"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
        />
        <input
          className="input"
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
        />
        <input
          className="input"
          placeholder="Company"
          value={form.company}
          onChange={(e) => setForm((prev) => ({ ...prev, company: e.target.value }))}
        />
        <textarea
          className="input md:col-span-2"
          rows={3}
          placeholder="Billing Address"
          value={form.billingAddress}
          onChange={(e) => setForm((prev) => ({ ...prev, billingAddress: e.target.value }))}
        />
        <div className="md:col-span-2 flex gap-2">
          <button className="btn-primary" type="submit">
            {editingId ? 'Update Client' : 'Add Client'}
          </button>
          {editingId && (
            <button
              className="btn-secondary"
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="py-2">Name</th>
              <th className="py-2">Company</th>
              <th className="py-2">Email</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id} className="border-t border-slate-100">
                <td className="py-2">{client.name}</td>
                <td className="py-2">{client.company || '-'}</td>
                <td className="py-2">{client.email || '-'}</td>
                <td className="py-2 flex gap-2">
                  <button className="btn-secondary" type="button" onClick={() => startEdit(client)}>
                    Edit
                  </button>
                  <button className="btn-secondary" type="button" onClick={() => deleteClient(client.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr>
                <td colSpan={4} className="py-3 text-slate-500">
                  No clients added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
