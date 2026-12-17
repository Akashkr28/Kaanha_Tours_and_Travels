import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getInvoice, updateInvoice } from '../api/client.js';

const BASE_ITEM_PATTERNS = [
  /^Distance charge/,
  /^Vehicle Charge/,
  /^Driver allowance/,
  /^Night halt charges/,
  /^Waiting charges/,
  /^Toll charges$/,
  /^Parking charges$/,
  /^Permit charges$/,
];

const isBaseItem = (description) => BASE_ITEM_PATTERNS.some((re) => re.test(description));

export default function EditInvoice() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [invoice, setInvoice] = useState(null);
  const [extraItems, setExtraItems] = useState([]);
  const [discountPerKm, setDiscountPerKm] = useState('0');
  const [additionalDiscount, setAdditionalDiscount] = useState('0');
  const [advancePaid, setAdvancePaid] = useState('0');
  const [nightHaltRate, setNightHaltRate] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getInvoice(id)
      .then((inv) => {
        setInvoice(inv);
        setExtraItems(
          inv.items
            .filter((item) => !isBaseItem(item.description))
            .map((item) => ({ description: item.description, rate: String(item.rate) }))
        );
        setDiscountPerKm(String(inv.discountPerKm ?? 0));
        setAdditionalDiscount(String(inv.additionalDiscount ?? 0));
        setAdvancePaid(String(inv.advancePaid ?? 0));
        setPaymentTerms(inv.paymentTerms || '');
      })
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, [id]);

  const updateExtraItem = (idx, field, value) => {
    setExtraItems((items) => items.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  };

  const removeExtraItem = (idx) => {
    setExtraItems((items) => items.filter((_, i) => i !== idx));
  };

  const addExtraItem = () => {
    setExtraItems((items) => [...items, { description: '', rate: '0' }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await updateInvoice(id, {
        extraItems: extraItems
          .filter((item) => item.description.trim())
          .map((item) => ({ description: item.description, rate: Number(item.rate) || 0 })),
        discountPerKm: Number(discountPerKm) || 0,
        additionalDiscount: Number(additionalDiscount) || 0,
        advancePaid: Number(advancePaid) || 0,
        paymentTerms,
        nightHaltRate: nightHaltRate !== '' ? Number(nightHaltRate) : undefined,
      });
      navigate(`/invoices/${id}`);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (error && !invoice) return <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>;
  if (!invoice) return <p className="text-slate-500">Loading...</p>;

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="mb-4 text-2xl font-semibold text-brand-900">Edit invoice {invoice.invoiceNumber}</h2>
      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Extra charges, discount &amp; advance</h3>

        {extraItems.length > 0 && (
          <div className="mb-3 space-y-2">
            {extraItems.map((item, idx) => (
              <div key={idx} className="flex gap-3">
                <div className="flex-1">
                  <label className="field-label">Description</label>
                  <input className="field-input" value={item.description} onChange={(e) => updateExtraItem(idx, 'description', e.target.value)} />
                </div>
                <div className="w-32">
                  <label className="field-label">Amount</label>
                  <input type="number" className="field-input" value={item.rate} onChange={(e) => updateExtraItem(idx, 'rate', e.target.value)} />
                </div>
                <button type="button" className="btn-danger self-end" onClick={() => removeExtraItem(idx)}>Remove</button>
              </div>
            ))}
          </div>
        )}

        <button type="button" className="btn-secondary" onClick={addExtraItem}>+ Add extra charge</button>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">Discount rate (Rs/km)</label>
            <input type="number" min="0" className="field-input" value={discountPerKm} onChange={(e) => setDiscountPerKm(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Additional discount (flat amount)</label>
            <input type="number" min="0" className="field-input" value={additionalDiscount} onChange={(e) => setAdditionalDiscount(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Advance paid</label>
            <input type="number" min="0" className="field-input" value={advancePaid} onChange={(e) => setAdvancePaid(e.target.value)} />
          </div>
          <div>
            <label className="field-label">Night halt rate (Rs/night) — leave blank to use rate card default</label>
            <input type="number" min="0" className="field-input" placeholder="Rate card default" value={nightHaltRate} onChange={(e) => setNightHaltRate(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Payment terms / notes</label>
            <textarea rows={2} className="field-input" value={paymentTerms} onChange={(e) => setPaymentTerms(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save changes'}
        </button>
        <button type="button" className="btn-secondary" onClick={() => navigate(`/invoices/${id}`)}>Cancel</button>
      </div>
    </form>
  );
}
