import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { createRentBill, getRentBill, listDrivers, listVehicles, updateRentBill } from '../api/client.js';

const DEFAULT_RATE = 1000; // Rs. per day; the last rate you used is remembered on this device
const RATE_KEY = 'kaanha.driverRentRate';

const fmt = (v) => `Rs. ${Number(v || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const today = () => new Date().toISOString().slice(0, 10);
const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

/** Calendar days from start to end, counting both days (same day = 1). Matches the server. */
function rentDays(start, end) {
  if (!start || !end) return 1;
  const s = new Date(`${start}T00:00:00Z`);
  const e = new Date(`${end}T00:00:00Z`);
  return Math.max(1, Math.round((e - s) / 86400000) + 1);
}

export default function DriverRentForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState({
    driverId: params.get('driverId') || '',
    vehicleId: '',
    startDate: today(),
    endDate: today(),
    days: 1,
    ratePerDay: Number(localStorage.getItem(RATE_KEY)) || DEFAULT_RATE,
    purpose: '',
    advancePaid: '',
    notes: '',
  });
  const [daysEdited, setDaysEdited] = useState(false);
  const [tolls, setTolls] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([listDrivers(), listVehicles()])
      .then(([d, v]) => {
        setDrivers(d);
        setVehicles(v);
        setForm((f) => ({ ...f, vehicleId: f.vehicleId || (v[0] ? String(v[0].id) : '') }));
      })
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    getRentBill(id)
      .then((b) => {
        setForm({
          driverId: String(b.driverId),
          vehicleId: b.vehicleId ? String(b.vehicleId) : '',
          startDate: toInputDate(b.startDate),
          endDate: toInputDate(b.endDate),
          days: b.days,
          ratePerDay: b.ratePerDay,
          purpose: b.purpose || '',
          advancePaid: b.advancePaid || '',
          notes: b.notes || '',
        });
        setTolls(b.tolls.map((t) => ({ description: t.description, amount: t.amount })));
        setDaysEdited(b.days !== rentDays(toInputDate(b.startDate), toInputDate(b.endDate)));
      })
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, [id, isEdit]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Keep days in step with the dates unless you typed your own number of days
  const setDate = (key) => (e) =>
    setForm((f) => {
      const next = { ...f, [key]: e.target.value };
      if (key === 'startDate' && next.endDate < next.startDate) next.endDate = next.startDate;
      if (!daysEdited) next.days = rentDays(next.startDate, next.endDate);
      return next;
    });

  const totals = useMemo(() => {
    const rent = Number(form.days || 0) * Number(form.ratePerDay || 0);
    const tollTotal = tolls.reduce((s, t) => s + Number(t.amount || 0), 0);
    const advance = Number(form.advancePaid || 0);
    return { rent, tollTotal, advance, total: rent + tollTotal - advance };
  }, [form.days, form.ratePerDay, form.advancePaid, tolls]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        days: Number(form.days),
        ratePerDay: Number(form.ratePerDay),
        advancePaid: Number(form.advancePaid || 0),
        vehicleId: form.vehicleId || null,
        tolls: tolls.filter((t) => t.description || t.amount),
      };
      const bill = isEdit ? await updateRentBill(id, payload) : await createRentBill(payload);
      localStorage.setItem(RATE_KEY, String(payload.ratePerDay));
      navigate(`/driver-rent/${bill.id}`);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-4">
        <Link to="/driver-rent" className="text-sm text-brand-600 hover:underline">← Driver car rent</Link>
        <h2 className="mt-1 text-2xl font-semibold text-brand-900">{isEdit ? 'Edit car rent bill' : 'New car rent bill'}</h2>
      </div>

      {error && <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <div className="card grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="driverId">Driver *</label>
          <select id="driverId" className="field-input" value={form.driverId} onChange={set('driverId')} required>
            <option value="">Choose a driver</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>{d.name}{d.phone ? ` (${d.phone})` : ''}</option>
            ))}
          </select>
          {drivers.length === 0 && (
            <p className="mt-1 text-xs text-slate-500">
              No drivers yet. <Link to="/drivers" className="text-brand-600 hover:underline">Add one first</Link>.
            </p>
          )}
        </div>
        <div>
          <label className="field-label" htmlFor="vehicleId">Car</label>
          <select id="vehicleId" className="field-input" value={form.vehicleId} onChange={set('vehicleId')}>
            <option value="">Not specified</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>{v.name}{v.registration ? ` – ${v.registration}` : ''}</option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="purpose">Purpose / particulars</label>
          <input
            id="purpose"
            className="field-input"
            maxLength={200}
            value={form.purpose}
            onChange={set('purpose')}
            placeholder="What he took the car for, e.g. Ranchi airport drop for his customer"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="startDate">Car taken on *</label>
          <input id="startDate" type="date" className="field-input" value={form.startDate} onChange={setDate('startDate')} required />
        </div>
        <div>
          <label className="field-label" htmlFor="endDate">Car returned on *</label>
          <input id="endDate" type="date" className="field-input" min={form.startDate} value={form.endDate} onChange={setDate('endDate')} required />
        </div>
        <div>
          <label className="field-label" htmlFor="days">Days *</label>
          <input
            id="days"
            type="number"
            step="0.5"
            min="0.5"
            className="field-input"
            value={form.days}
            onChange={(e) => {
              setDaysEdited(true);
              set('days')(e);
            }}
            required
          />
          <p className="mt-1 text-xs text-slate-500">
            Counted from the dates (same day = 1).
            {daysEdited && (
              <>
                {' '}
                <button
                  type="button"
                  className="text-brand-600 hover:underline"
                  onClick={() => {
                    setDaysEdited(false);
                    setForm((f) => ({ ...f, days: rentDays(f.startDate, f.endDate) }));
                  }}
                >
                  Use dates
                </button>
              </>
            )}
          </p>
        </div>
        <div>
          <label className="field-label" htmlFor="ratePerDay">Rent per day (Rs.) *</label>
          <input id="ratePerDay" type="number" min="0" step="50" className="field-input" value={form.ratePerDay} onChange={set('ratePerDay')} required />
        </div>
      </div>

      <div className="card">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Tolls</h3>
          <button type="button" className="btn-secondary" onClick={() => setTolls((t) => [...t, { description: '', amount: '' }])}>
            + Add toll
          </button>
        </div>
        {tolls.length === 0 && <p className="text-sm text-slate-500">No tolls. Add each toll the driver should pay back.</p>}
        <div className="space-y-2">
          {tolls.map((t, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <input
                className="field-input min-w-0 flex-1"
                placeholder="Toll plaza / route (e.g. Jamshedpur–Ranchi)"
                aria-label={`Toll ${i + 1} description`}
                value={t.description}
                onChange={(e) => setTolls((list) => list.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))}
              />
              <input
                className="field-input w-32"
                type="number"
                min="0"
                step="1"
                placeholder="Amount"
                aria-label={`Toll ${i + 1} amount`}
                value={t.amount}
                onChange={(e) => setTolls((list) => list.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)))}
              />
              <button type="button" className="text-sm text-red-600 hover:underline" onClick={() => setTolls((list) => list.filter((_, j) => j !== i))}>
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="card grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="advancePaid">Advance already received (Rs.)</label>
          <input id="advancePaid" type="number" min="0" className="field-input" value={form.advancePaid} onChange={set('advancePaid')} placeholder="0" />
        </div>
        <div>
          <label className="field-label" htmlFor="notes">Notes (printed on the bill)</label>
          <input id="notes" className="field-input" value={form.notes} onChange={set('notes')} placeholder="e.g. Car taken for Ranchi airport drop" />
        </div>
      </div>

      <div className="card">
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between"><dt>Car rent ({form.days || 0} days × {fmt(form.ratePerDay)})</dt><dd>{fmt(totals.rent)}</dd></div>
          <div className="flex justify-between"><dt>Tolls</dt><dd>{fmt(totals.tollTotal)}</dd></div>
          {totals.advance > 0 && <div className="flex justify-between"><dt>Advance received</dt><dd>– {fmt(totals.advance)}</dd></div>}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900"><dt>Total due from driver</dt><dd>{fmt(totals.total)}</dd></div>
        </dl>
        <div className="mt-4 flex gap-2">
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create bill'}</button>
          <Link to={isEdit ? `/driver-rent/${id}` : '/driver-rent'} className="btn-secondary">Cancel</Link>
        </div>
      </div>
    </form>
  );
}
