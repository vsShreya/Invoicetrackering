import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/apiClient';

const currency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(
    Number(value || 0)
  );

export default function InvoicePrintPage() {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState(null);
  const [items, setItems] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const loadInvoice = async () => {
      const { data } = await api.get(`/invoices/${id}`);
      setInvoice(data.invoice);
      setItems(data.items || []);
      setPayments(data.payments || []);
      setLoading(false);
    };

    loadInvoice();
  }, [id]);

  if (loading) {
    return <p className="p-4">Loading invoice...</p>;
  }

  if (!invoice) {
    return <p className="p-4">Invoice not found.</p>;
  }

  return (
    <div className="space-y-5">
      <div className="no-print flex items-center justify-between">
        <Link className="btn-secondary" to="/invoices">
          Back to Invoices
        </Link>
        <button className="btn-primary" type="button" onClick={() => window.print()}>
          Download / Print PDF
        </button>
      </div>

      <section className="card print-shell space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-2xl font-semibold">INVOICE</h1>
            <p className="text-sm text-slate-600">#{invoice.invoice_number}</p>
          </div>
          <div className="text-sm text-slate-700">
            <p>
              <strong>Issue Date:</strong> {invoice.issue_date}
            </p>
            <p>
              <strong>Due Date:</strong> {invoice.due_date}
            </p>
            <p>
              <strong>Status:</strong> {invoice.status}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Bill To</p>
            <p className="mt-1 font-semibold">{invoice.client_name}</p>
            <p className="text-sm text-slate-700">{invoice.client_company || '-'}</p>
            <p className="text-sm text-slate-700">{invoice.client_email || '-'}</p>
            <p className="text-sm text-slate-700">{invoice.client_phone || '-'}</p>
            <p className="text-sm text-slate-700">{invoice.billing_address || '-'}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">Notes</p>
            <p className="mt-1 text-sm text-slate-700">{invoice.notes || 'No notes'}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-2">Description</th>
                <th className="py-2">Qty</th>
                <th className="py-2">Unit Price</th>
                <th className="py-2">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="py-2">{item.description}</td>
                  <td className="py-2">{item.quantity}</td>
                  <td className="py-2">{currency(item.unit_price)}</td>
                  <td className="py-2">{currency(item.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ml-auto w-full max-w-sm space-y-2 text-sm">
          <p className="flex justify-between">
            <span>Subtotal</span>
            <span>{currency(invoice.subtotal)}</span>
          </p>
          <p className="flex justify-between">
            <span>Tax ({invoice.tax_rate}%)</span>
            <span>{currency(invoice.tax_amount)}</span>
          </p>
          <p className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{currency(invoice.total_amount)}</span>
          </p>
          <p className="flex justify-between">
            <span>Paid</span>
            <span>{currency(invoice.paid_amount)}</span>
          </p>
          <p className="flex justify-between text-lg font-semibold text-brand-700">
            <span>Balance</span>
            <span>{currency(invoice.total_amount - invoice.paid_amount)}</span>
          </p>
        </div>

        {payments.length > 0 && (
          <div>
            <h2 className="mb-2 text-base font-semibold">Payment History</h2>
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500">
                <tr>
                  <th className="py-2">Date</th>
                  <th className="py-2">Method</th>
                  <th className="py-2">Reference</th>
                  <th className="py-2">Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id} className="border-t border-slate-100">
                    <td className="py-2">{payment.payment_date}</td>
                    <td className="py-2">{payment.payment_method}</td>
                    <td className="py-2">{payment.reference_note || '-'}</td>
                    <td className="py-2">{currency(payment.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
