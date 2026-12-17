import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { listDrivers, createDriver, updateDriver, deleteDriver } from '../api/client.js';

const emptyForm = { name: '', phone: '', licenseNo: '' };

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () =>
    listDrivers()
      .then(setDrivers)
      .catch((err) => setError(err.response?.data?.error || err.message));

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      await createDriver(form);
      setForm(emptyForm);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSave = async (id) => {
    setError('');
    try {
      await updateDriver(id, editForm);
      setEditId(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this driver? They will be removed from future trips but past records are preserved.')) return;
    setError('');
    try {
      await deleteDriver(id);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const startEdit = (driver) => {
    setEditId(driver.id);
    setEditForm({ name: driver.name || '', phone: driver.phone || '', licenseNo: driver.licenseNo || '' });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-brand-900">Drivers</h2>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      {/* Add driver form */}
      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Add driver</h3>
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div className="sm:col-span-1">
            <label className="field-label">Name *</label>
            <input className="field-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label className="field-label">Phone</label>
            <input className="field-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="field-label">License No.</label>
            <input className="field-input" value={form.licenseNo} onChange={(e) => setForm({ ...form, licenseNo: e.target.value })} />
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? 'Adding…' : 'Add Driver'}
            </button>
          </div>
        </form>
      </div>

      {/* Driver table */}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-2 py-2 font-medium">Name</th>
              <th className="px-2 py-2 font-medium">Phone</th>
              <th className="px-2 py-2 font-medium">License No.</th>
              <th className="px-2 py-2 text-center font-medium">Total trips</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {drivers.map((driver) =>
              editId === driver.id ? (
                <tr key={driver.id} className="bg-brand-50">
                  <td className="px-2 py-2">
                    <input className="field-input" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                  </td>
                  <td className="px-2 py-2">
                    <input className="field-input" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                  </td>
                  <td className="px-2 py-2">
                    <input className="field-input" value={editForm.licenseNo} onChange={(e) => setEditForm({ ...editForm, licenseNo: e.target.value })} />
                  </td>
                  <td className="px-2 py-2 text-center text-slate-400">{driver._count?.trips ?? 0}</td>
                  <td className="px-2 py-2 whitespace-nowrap text-right">
                    <button type="button" className="text-emerald-600 hover:underline" onClick={() => handleEditSave(driver.id)}>Save</button>
                    {' · '}
                    <button type="button" className="text-slate-500 hover:underline" onClick={() => setEditId(null)}>Cancel</button>
                  </td>
                </tr>
              ) : (
                <tr key={driver.id} className="hover:bg-slate-50">
                  <td className="px-2 py-2 font-medium text-slate-900">{driver.name}</td>
                  <td className="px-2 py-2 text-slate-600">{driver.phone || '—'}</td>
                  <td className="px-2 py-2 text-slate-600 font-mono text-xs">{driver.licenseNo || '—'}</td>
                  <td className="px-2 py-2 text-center">
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">{driver._count?.trips ?? 0}</span>
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-right">
                    <Link to={`/driver-rent/new?driverId=${driver.id}`} className="text-emerald-700 hover:underline">Bill car rent</Link>
                    {' · '}
                    <button type="button" className="text-brand-600 hover:underline" onClick={() => startEdit(driver)}>Edit</button>
                    {' · '}
                    <button type="button" className="text-red-600 hover:underline" onClick={() => handleDelete(driver.id)}>Delete</button>
                  </td>
                </tr>
              )
            )}
            {drivers.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-400">No drivers yet. Add one above.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
