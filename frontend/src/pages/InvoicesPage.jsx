import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/apiClient';

const currency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(
    Number(value || 0)
  );

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [paymentForm, setPaymentForm] = useState({
    invoiceId: null,
    amount: '',
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentMethod: 'BANK_TRANSFER',
    referenceNote: '',
  });

  const loadInvoices = async () => {
    const { data } = await api.get('/invoices');
    setInvoices(data.invoices || []);
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const deleteInvoice = async (id) => {
    await api.delete(`/invoices/${id}`);
    await loadInvoices();
  };

  const submitPayment = async (event) => {
    event.preventDefault();
    await api.post(`/invoices/${paymentForm.invoiceId}/payments`, {
      amount: Number(paymentForm.amount),
      paymentDate: paymentForm.paymentDate,
      paymentMethod: paymentForm.paymentMethod,
      referenceNote: paymentForm.referenceNote,
    });

    setPaymentForm({
      invoiceId: null,
      amount: '',
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMethod: 'BANK_TRANSFER',
      referenceNote: '',
    });
    await loadInvoices();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Invoices</h1>
        <Link className="btn-primary" to="/invoices/new">
          New Invoice
        </Link>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="py-2">Invoice</th>
              <th className="py-2">Client</th>
              <th className="py-2">Status</th>
              <th className="py-2">Total</th>
              <th className="py-2">Paid</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="border-t border-slate-100">
                <td className="py-2">{invoice.invoice_number}</td>
                <td className="py-2">{invoice.client_name}</td>
                <td className="py-2">{invoice.status}</td>
                <td className="py-2">{currency(invoice.total_amount)}</td>
                <td className="py-2">{currency(invoice.paid_amount)}</td>
                <td className="py-2 flex gap-2">
                  <Link className="btn-secondary" to={`/invoices/${invoice.id}/edit`}>
                    Edit
                  </Link>
                  <Link className="btn-secondary" to={`/invoices/${invoice.id}/print`}>
                    Export PDF
                  </Link>
                  <button className="btn-secondary" type="button" onClick={() => deleteInvoice(invoice.id)}>
                    Delete
                  </button>
                  <button
                    className="btn-secondary"
                    type="button"
                    onClick={() => setPaymentForm((prev) => ({ ...prev, invoiceId: invoice.id }))}
                  >
                    Add Payment
                  </button>
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={6} className="py-3 text-slate-500">
                  No invoices found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {paymentForm.invoiceId && (
        <form className="card grid grid-cols-1 gap-3 md:grid-cols-4" onSubmit={submitPayment}>
          <input
            className="input"
            type="number"
            min="0"
            step="0.01"
            placeholder="Amount"
            value={paymentForm.amount}
            onChange={(e) => setPaymentForm((prev) => ({ ...prev, amount: e.target.value }))}
            required
          />
          <input
            className="input"
            type="date"
            value={paymentForm.paymentDate}
            onChange={(e) => setPaymentForm((prev) => ({ ...prev, paymentDate: e.target.value }))}
            required
          />
          <select
            className="input"
            value={paymentForm.paymentMethod}
            onChange={(e) => setPaymentForm((prev) => ({ ...prev, paymentMethod: e.target.value }))}
          >
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="UPI">UPI</option>
            <option value="CASH">Cash</option>
            <option value="CARD">Card</option>
          </select>
          <input
            className="input"
            placeholder="Reference note"
            value={paymentForm.referenceNote}
            onChange={(e) => setPaymentForm((prev) => ({ ...prev, referenceNote: e.target.value }))}
          />
          <div className="md:col-span-4 flex gap-2">
            <button className="btn-primary" type="submit">
              Save Payment
            </button>
            <button
              className="btn-secondary"
              type="button"
              onClick={() =>
                setPaymentForm({
                  invoiceId: null,
                  amount: '',
                  paymentDate: new Date().toISOString().slice(0, 10),
                  paymentMethod: 'BANK_TRANSFER',
                  referenceNote: '',
                })
              }
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
