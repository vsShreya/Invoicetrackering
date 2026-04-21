import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/apiClient';

const initialItem = { description: '', quantity: 1, unitPrice: 0 };

export default function InvoiceFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({
    clientId: '',
    issueDate: new Date().toISOString().slice(0, 10),
    dueDate: new Date().toISOString().slice(0, 10),
    taxRate: 0,
    notes: '',
    items: [initialItem],
  });

  useEffect(() => {
    const loadData = async () => {
      const [{ data: clientsData }] = await Promise.all([api.get('/clients')]);
      setClients(clientsData.clients || []);

      if (isEdit) {
        const { data } = await api.get(`/invoices/${id}`);
        setForm({
          clientId: data.invoice.client_id,
          issueDate: data.invoice.issue_date,
          dueDate: data.invoice.due_date,
          taxRate: Number(data.invoice.tax_rate),
          notes: data.invoice.notes || '',
          items: data.items.map((item) => ({
            description: item.description,
            quantity: Number(item.quantity),
            unitPrice: Number(item.unit_price),
          })),
        });
      }
    };

    loadData();
  }, [id, isEdit]);

  const subtotal = useMemo(
    () =>
      form.items.reduce(
        (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
        0
      ),
    [form.items]
  );
  const taxAmount = (subtotal * Number(form.taxRate || 0)) / 100;
  const total = subtotal + taxAmount;

  const setItem = (index, patch) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const addItem = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, initialItem] }));
  };

  const removeItem = (index) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      clientId: Number(form.clientId),
    };

    if (isEdit) {
      await api.put(`/invoices/${id}`, payload);
    } else {
      await api.post('/invoices', payload);
    }
    navigate('/invoices');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{isEdit ? 'Edit Invoice' : 'Create Invoice'}</h1>
        <Link className="btn-secondary" to="/invoices">
          Back
        </Link>
      </div>

      <form className="space-y-4" onSubmit={submit}>
        <div className="card grid grid-cols-1 gap-3 md:grid-cols-3">
          <select
            className="input"
            value={form.clientId}
            onChange={(e) => setForm((prev) => ({ ...prev, clientId: e.target.value }))}
            required
          >
            <option value="">Select Client</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
          <input
            className="input"
            type="date"
            value={form.issueDate}
            onChange={(e) => setForm((prev) => ({ ...prev, issueDate: e.target.value }))}
            required
          />
          <input
            className="input"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm((prev) => ({ ...prev, dueDate: e.target.value }))}
            required
          />
        </div>

        <div className="card space-y-3">
          <h2 className="text-lg font-semibold">Line Items</h2>
          {form.items.map((item, index) => (
            <div key={index} className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_120px_140px_auto]">
              <input
                className="input"
                placeholder="Description"
                value={item.description}
                onChange={(e) => setItem(index, { description: e.target.value })}
                required
              />
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => setItem(index, { quantity: e.target.value })}
                required
              />
              <input
                className="input"
                type="number"
                min="0"
                step="0.01"
                placeholder="Unit Price"
                value={item.unitPrice}
                onChange={(e) => setItem(index, { unitPrice: e.target.value })}
                required
              />
              <button
                className="btn-secondary"
                type="button"
                onClick={() => removeItem(index)}
                disabled={form.items.length === 1}
              >
                Remove
              </button>
            </div>
          ))}
          <button className="btn-secondary" type="button" onClick={addItem}>
            Add Item
          </button>
        </div>

        <div className="card grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm text-slate-600">Tax Rate (%)</label>
            <input
              className="input"
              type="number"
              min="0"
              step="0.01"
              value={form.taxRate}
              onChange={(e) => setForm((prev) => ({ ...prev, taxRate: e.target.value }))}
            />
            <textarea
              className="input"
              rows={4}
              placeholder="Invoice Notes"
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            />
          </div>
          <div className="rounded-lg border border-slate-200 p-4 text-sm">
            <p className="flex justify-between"><span>Subtotal</span><span>{subtotal.toFixed(2)}</span></p>
            <p className="mt-2 flex justify-between"><span>Tax</span><span>{taxAmount.toFixed(2)}</span></p>
            <p className="mt-2 flex justify-between text-lg font-semibold"><span>Total</span><span>{total.toFixed(2)}</span></p>
          </div>
        </div>

        <button className="btn-primary" type="submit">
          {isEdit ? 'Update Invoice' : 'Create Invoice'}
        </button>
      </form>
    </div>
  );
}
