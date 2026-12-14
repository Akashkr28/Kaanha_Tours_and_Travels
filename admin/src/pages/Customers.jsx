import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listCustomers, createCustomer, updateCustomer, deleteCustomer } from '../api/client.js';

const emptyCustomer = {
  name: '', aliasName: '', phone: '', email: '', gstin: '',
  address1: '', address2: '', city: '', state: '', pincode: '',
};

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyCustomer);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(emptyCustomer);

  const load = async () => {
    try {
      setCustomers(await listCustomers());
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createCustomer(form);
      setForm(emptyCustomer);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const startEdit = (customer) => {
    setEditingId(customer.id);
    setEditForm({
      name: customer.name || '', aliasName: customer.aliasName || '',
      phone: customer.phone || '', email: customer.email || '', gstin: customer.gstin || '',
      address1: customer.address1 || '', address2: customer.address2 || '',
      city: customer.city || '', state: customer.state || '', pincode: customer.pincode || '',
    });
  };

  const cancelEdit = () => { setEditingId(null); setEditForm(emptyCustomer); };

  const handleSave = async (id) => {
    setError('');
    try {
      await updateCustomer(id, editForm);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer? This will fail if they have trips or invoices.')) return;
    setError('');
    try {
      await deleteCustomer(id);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const filtered = customers.filter((c) =>
    !search ||
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search) ||
    c.gstin?.toLowerCase().includes(search.toLowerCase())
  );

  const f = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const ef = (key) => (e) => setEditForm({ ...editForm, [key]: e.target.value });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Bill to (Customers)</h2>
        <input
          type="text"
          placeholder="Search…"
          className="field-input max-w-xs"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      {/* Add form */}
      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Add customer</h3>
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="field-label">Company / Name *</label>
            <input className="field-input" value={form.name} onChange={f('name')} required />
          </div>
          <div>
            <label className="field-label">Alias name</label>
            <input className="field-input" value={form.aliasName} onChange={f('aliasName')} />
          </div>
          <div>
            <label className="field-label">GSTIN</label>
            <input className="field-input font-mono uppercase" placeholder="22AAAAA0000A1Z5" value={form.gstin} onChange={f('gstin')} />
          </div>
          <div>
            <label className="field-label">Phone</label>
            <input className="field-input" value={form.phone} onChange={f('phone')} />
          </div>
          <div>
            <label className="field-label">Email</label>
            <input className="field-input" value={form.email} onChange={f('email')} />
          </div>
          <div>
            <label className="field-label">Address line 1</label>
            <input className="field-input" value={form.address1} onChange={f('address1')} />
          </div>
          <div>
            <label className="field-label">Address line 2</label>
            <input className="field-input" value={form.address2} onChange={f('address2')} />
          </div>
          <div>
            <label className="field-label">City</label>
            <input className="field-input" value={form.city} onChange={f('city')} />
          </div>
          <div>
            <label className="field-label">State</label>
            <input className="field-input" value={form.state} onChange={f('state')} />
          </div>
          <div>
            <label className="field-label">Pincode</label>
            <input className="field-input" value={form.pincode} onChange={f('pincode')} />
          </div>
          <div className="sm:col-span-3">
            <button type="submit" className="btn-primary">Add customer</button>
          </div>
        </form>
      </div>

      {/* Customer list */}
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-2 py-2 font-medium">Name</th>
              <th className="px-2 py-2 font-medium">GSTIN</th>
              <th className="px-2 py-2 font-medium">Phone</th>
              <th className="px-2 py-2 font-medium">City/State</th>
              <th className="px-2 py-2 text-center font-medium">Invoices</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((c) =>
              editingId === c.id ? (
                <tr key={c.id} className="bg-blue-50">
                  <td className="px-2 py-2 space-y-1">
                    <input className="field-input" placeholder="Name" value={editForm.name} onChange={ef('name')} />
                    <input className="field-input" placeholder="Alias" value={editForm.aliasName} onChange={ef('aliasName')} />
                  </td>
                  <td className="px-2 py-2">
                    <input className="field-input font-mono uppercase text-xs" placeholder="GSTIN" value={editForm.gstin} onChange={ef('gstin')} />
                  </td>
                  <td className="px-2 py-2 space-y-1">
                    <input className="field-input" placeholder="Phone" value={editForm.phone} onChange={ef('phone')} />
                    <input className="field-input" placeholder="Email" value={editForm.email} onChange={ef('email')} />
                  </td>
                  <td className="px-2 py-2 space-y-1">
                    <input className="field-input" placeholder="Addr line 1" value={editForm.address1} onChange={ef('address1')} />
                    <input className="field-input" placeholder="Addr line 2" value={editForm.address2} onChange={ef('address2')} />
                    <div className="flex gap-1">
                      <input className="field-input" placeholder="City" value={editForm.city} onChange={ef('city')} />
                      <input className="field-input w-20" placeholder="State" value={editForm.state} onChange={ef('state')} />
                      <input className="field-input w-20" placeholder="PIN" value={editForm.pincode} onChange={ef('pincode')} />
                    </div>
                  </td>
                  <td className="px-2 py-2"></td>
                  <td className="px-2 py-2 whitespace-nowrap text-right">
                    <button type="button" className="text-emerald-600 hover:underline" onClick={() => handleSave(c.id)}>Save</button>
                    {' · '}
                    <button type="button" className="text-slate-500 hover:underline" onClick={cancelEdit}>Cancel</button>
                  </td>
                </tr>
              ) : (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-2 py-2">
                    <Link to={`/customers/${c.id}`} className="font-medium text-blue-700 hover:underline">{c.name}</Link>
                    {c.aliasName && <div className="text-xs text-slate-400">({c.aliasName})</div>}
                  </td>
                  <td className="px-2 py-2 font-mono text-xs text-slate-600">{c.gstin || '—'}</td>
                  <td className="px-2 py-2 text-slate-600">{c.phone || '—'}</td>
                  <td className="px-2 py-2 text-slate-600">{[c.city, c.state].filter(Boolean).join(', ') || '—'}</td>
                  <td className="px-2 py-2 text-center">
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700">{c._count?.invoices ?? 0}</span>
                  </td>
                  <td className="px-2 py-2 whitespace-nowrap text-right">
                    <Link to={`/customers/${c.id}`} className="text-blue-600 hover:underline">View</Link>
                    {' · '}
                    <button type="button" className="text-slate-600 hover:underline" onClick={() => startEdit(c)}>Edit</button>
                    {' · '}
                    <button type="button" className="text-red-600 hover:underline" onClick={() => handleDelete(c.id)}>Delete</button>
                  </td>
                </tr>
              )
            )}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-4 text-center text-slate-400">No customers found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
