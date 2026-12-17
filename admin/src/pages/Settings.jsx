import { useEffect, useState } from 'react';
import { getSettings, updateSettings } from '../api/client.js';

const emptyProfile = {
  name: '',
  contactNo: '',
  email: '',
  address: '',
  panNo: '',
  aadharNo: '',
  gstin: '',
  upiId: '',
};

export default function Settings() {
  const [form, setForm] = useState(emptyProfile);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings()
      .then((profile) => setForm({
        name: profile.name || '',
        contactNo: profile.contactNo || '',
        email: profile.email || '',
        address: profile.address || '',
        panNo: profile.panNo || '',
        aadharNo: profile.aadharNo || '',
        gstin: profile.gstin || '',
        upiId: profile.upiId || '',
      }))
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await updateSettings(form);
      setSuccess('Settings saved.');
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="mb-4 text-2xl font-semibold text-brand-900">Settings</h2>
      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}
      {success && (
        <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</div>
      )}

      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Your details</h3>
        <p className="mb-3 text-sm text-slate-500">These details appear on the invoice, directly below the company name.</p>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label">Name</label>
            <input className="field-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Contact no.</label>
            <input className="field-input" value={form.contactNo} onChange={(e) => setForm({ ...form, contactNo: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Email ID</label>
            <input className="field-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="field-label">PAN No.</label>
            <input className="field-input" value={form.panNo} onChange={(e) => setForm({ ...form, panNo: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Aadhar No.</label>
            <input className="field-input" value={form.aadharNo} onChange={(e) => setForm({ ...form, aadharNo: e.target.value })} />
          </div>
          <div>
            <label className="field-label">GSTIN (shown on invoice PDF)</label>
            <input className="field-input font-mono uppercase" placeholder="22AAAAA0000A1Z5" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="upiId">UPI ID for payments (optional)</label>
            <input
              id="upiId"
              className="field-input font-mono"
              placeholder="yourname@idfcbank"
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value.trim() })}
            />
            <p className="mt-1 text-xs text-slate-500">
              When set, unpaid driver car rent bills show a &ldquo;scan to pay&rdquo; UPI QR (with the amount
              filled in) instead of your bank details. Leave empty to keep showing bank details.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Address</label>
            <textarea rows={2} className="field-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
