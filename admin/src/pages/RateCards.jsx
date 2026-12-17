import { useEffect, useState } from 'react';
import {
  listVehicles,
  createVehicle,
  updateVehicle,
  listRateCards,
  createRateCard,
  deleteRateCard,
} from '../api/client.js';

const emptyVehicle = { name: '', type: '', registration: '', ownershipType: 'OWN', rentalCostPerKm: '', rentalCostPerDay: '' };
const emptyRateCard = {
  vehicleId: '',
  perKmRate: '',
  driverAllowance: '',
  nightHaltFee: '',
  waitingFeePerHr: '',
  gstPercent: '5',
  effectiveFrom: '',
};

export default function RateCards() {
  const [vehicles, setVehicles] = useState([]);
  const [rateCards, setRateCards] = useState([]);
  const [vehicleForm, setVehicleForm] = useState(emptyVehicle);
  const [rateCardForm, setRateCardForm] = useState(emptyRateCard);
  const [error, setError] = useState('');
  const [editingVehicleId, setEditingVehicleId] = useState(null);
  const [editVehicleForm, setEditVehicleForm] = useState(emptyVehicle);

  const load = async () => {
    try {
      const [v, r] = await Promise.all([listVehicles(), listRateCards()]);
      setVehicles(v);
      setRateCards(r);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createVehicle(vehicleForm);
      setVehicleForm(emptyVehicle);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleAddRateCard = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createRateCard({
        ...rateCardForm,
        perKmRate: Number(rateCardForm.perKmRate),
        driverAllowance: Number(rateCardForm.driverAllowance),
        nightHaltFee: Number(rateCardForm.nightHaltFee),
        waitingFeePerHr: Number(rateCardForm.waitingFeePerHr),
        gstPercent: Number(rateCardForm.gstPercent),
      });
      setRateCardForm(emptyRateCard);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleDeleteRateCard = async (id) => {
    try {
      await deleteRateCard(id);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const startEditVehicle = (vehicle) => {
    setEditingVehicleId(vehicle.id);
    setEditVehicleForm({
      name: vehicle.name,
      type: vehicle.type,
      registration: vehicle.registration || '',
      ownershipType: vehicle.ownershipType || 'OWN',
      rentalCostPerKm: vehicle.rentalCostPerKm || '',
      rentalCostPerDay: vehicle.rentalCostPerDay || '',
    });
  };

  const cancelEditVehicle = () => {
    setEditingVehicleId(null);
    setEditVehicleForm(emptyVehicle);
  };

  const handleSaveVehicle = async (id) => {
    setError('');
    try {
      await updateVehicle(id, editVehicleForm);
      setEditingVehicleId(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-4 text-2xl font-semibold text-brand-900">Rate cards</h2>
      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Add vehicle</h3>
        <form onSubmit={handleAddVehicle} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label">Name</label>
            <input
              className="field-input"
              value={vehicleForm.name}
              onChange={(e) => setVehicleForm({ ...vehicleForm, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="field-label">Type</label>
            <input
              className="field-input"
              value={vehicleForm.type}
              onChange={(e) => setVehicleForm({ ...vehicleForm, type: e.target.value })}
              placeholder="e.g. Sedan, SUV, Tempo Traveller"
              required
            />
          </div>
          <div>
            <label className="field-label">Registration number (optional)</label>
            <input
              className="field-input"
              value={vehicleForm.registration}
              onChange={(e) => setVehicleForm({ ...vehicleForm, registration: e.target.value })}
            />
          </div>
          <div>
            <label className="field-label">Ownership</label>
            <select
              className="field-input"
              value={vehicleForm.ownershipType}
              onChange={(e) => setVehicleForm({ ...vehicleForm, ownershipType: e.target.value })}
            >
              <option value="OWN">Own vehicle</option>
              <option value="RENTED">Rented / hired</option>
            </select>
          </div>
          {vehicleForm.ownershipType === 'RENTED' && (
            <>
              <div>
                <label className="field-label">Rental cost per km (Rs.)</label>
                <input
                  type="number" min="0" step="0.01" className="field-input"
                  value={vehicleForm.rentalCostPerKm}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, rentalCostPerKm: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="field-label">Rental cost per day (Rs.)</label>
                <input
                  type="number" min="0" step="0.01" className="field-input"
                  value={vehicleForm.rentalCostPerDay}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, rentalCostPerDay: e.target.value })}
                  placeholder="0.00"
                />
              </div>
            </>
          )}
          <div className="sm:col-span-3">
            <button type="submit" className="btn-primary">Add vehicle</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Existing vehicles</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-2 py-2 font-medium">Name</th>
              <th className="px-2 py-2 font-medium">Type</th>
              <th className="px-2 py-2 font-medium">Registration</th>
              <th className="px-2 py-2 font-medium">Ownership</th>
              <th className="px-2 py-2 font-medium">Rental cost</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehicles.map((v) => (
              <tr key={v.id}>
                {editingVehicleId === v.id ? (
                  <>
                    <td className="px-2 py-2">
                      <input className="field-input" value={editVehicleForm.name}
                        onChange={(e) => setEditVehicleForm({ ...editVehicleForm, name: e.target.value })} />
                    </td>
                    <td className="px-2 py-2">
                      <input className="field-input" value={editVehicleForm.type}
                        onChange={(e) => setEditVehicleForm({ ...editVehicleForm, type: e.target.value })} />
                    </td>
                    <td className="px-2 py-2">
                      <input className="field-input" value={editVehicleForm.registration}
                        onChange={(e) => setEditVehicleForm({ ...editVehicleForm, registration: e.target.value })} />
                    </td>
                    <td className="px-2 py-2">
                      <select className="field-input" value={editVehicleForm.ownershipType}
                        onChange={(e) => setEditVehicleForm({ ...editVehicleForm, ownershipType: e.target.value })}>
                        <option value="OWN">Own</option>
                        <option value="RENTED">Rented</option>
                      </select>
                    </td>
                    <td className="px-2 py-2">
                      {editVehicleForm.ownershipType === 'RENTED' ? (
                        <div className="flex gap-1">
                          <input type="number" min="0" step="0.01" className="field-input w-20" placeholder="/km"
                            value={editVehicleForm.rentalCostPerKm}
                            onChange={(e) => setEditVehicleForm({ ...editVehicleForm, rentalCostPerKm: e.target.value })} />
                          <input type="number" min="0" step="0.01" className="field-input w-20" placeholder="/day"
                            value={editVehicleForm.rentalCostPerDay}
                            onChange={(e) => setEditVehicleForm({ ...editVehicleForm, rentalCostPerDay: e.target.value })} />
                        </div>
                      ) : <span className="text-slate-400 text-xs">—</span>}
                    </td>
                    <td className="px-2 py-2 text-right whitespace-nowrap">
                      <button type="button" className="btn-primary" onClick={() => handleSaveVehicle(v.id)}>Save</button>
                      {' '}
                      <button type="button" className="btn-secondary" onClick={cancelEditVehicle}>Cancel</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-2 py-2">{v.name}</td>
                    <td className="px-2 py-2">{v.type}</td>
                    <td className="px-2 py-2">{v.registration || '-'}</td>
                    <td className="px-2 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        v.ownershipType === 'RENTED' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {v.ownershipType === 'RENTED' ? 'Rented' : 'Own'}
                      </span>
                    </td>
                    <td className="px-2 py-2 text-xs text-slate-500">
                      {v.ownershipType === 'RENTED'
                        ? [v.rentalCostPerKm > 0 && `Rs.${v.rentalCostPerKm}/km`, v.rentalCostPerDay > 0 && `Rs.${v.rentalCostPerDay}/day`].filter(Boolean).join(' · ') || '—'
                        : '—'}
                    </td>
                    <td className="px-2 py-2 text-right">
                      <button type="button" className="btn-secondary" onClick={() => startEditVehicle(v)}>Edit</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {vehicles.length === 0 && (
              <tr>
                <td colSpan={4} className="py-4 text-center text-slate-400">No vehicles yet</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Add rate card</h3>
        <form onSubmit={handleAddRateCard} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="sm:col-span-3">
            <label className="field-label">Vehicle</label>
            <select
              className="field-input"
              value={rateCardForm.vehicleId}
              onChange={(e) => setRateCardForm({ ...rateCardForm, vehicleId: e.target.value })}
              required
            >
              <option value="">Select vehicle</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>{v.name} ({v.type})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label">Per KM rate</label>
            <input type="number" min="0" step="0.01" className="field-input"
              value={rateCardForm.perKmRate}
              onChange={(e) => setRateCardForm({ ...rateCardForm, perKmRate: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="field-label">Vehicle Charge</label>
            <input type="number" min="0" step="0.01" className="field-input"
              value={rateCardForm.driverAllowance}
              onChange={(e) => setRateCardForm({ ...rateCardForm, driverAllowance: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="field-label">Night halt fee</label>
            <input type="number" min="0" step="0.01" className="field-input"
              value={rateCardForm.nightHaltFee}
              onChange={(e) => setRateCardForm({ ...rateCardForm, nightHaltFee: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="field-label">Waiting fee per hour</label>
            <input type="number" min="0" step="0.01" className="field-input"
              value={rateCardForm.waitingFeePerHr}
              onChange={(e) => setRateCardForm({ ...rateCardForm, waitingFeePerHr: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="field-label">GST %</label>
            <input type="number" min="0" step="0.01" className="field-input"
              value={rateCardForm.gstPercent}
              onChange={(e) => setRateCardForm({ ...rateCardForm, gstPercent: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="field-label">Effective from (optional, defaults to now)</label>
            <input type="date" className="field-input"
              value={rateCardForm.effectiveFrom}
              onChange={(e) => setRateCardForm({ ...rateCardForm, effectiveFrom: e.target.value })}
            />
          </div>
          <div className="sm:col-span-3">
            <button type="submit" className="btn-primary">Add rate card</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Existing rate cards</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-2 py-2 font-medium">Vehicle</th>
              <th className="px-2 py-2 font-medium text-right">Per KM</th>
              <th className="px-2 py-2 font-medium text-right">Vehicle Charge</th>
              <th className="px-2 py-2 font-medium text-right">Night halt</th>
              <th className="px-2 py-2 font-medium text-right">Waiting/hr</th>
              <th className="px-2 py-2 font-medium text-right">GST %</th>
              <th className="px-2 py-2 font-medium">Effective from</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rateCards.map((rc) => (
              <tr key={rc.id}>
                <td className="px-2 py-2">{rc.vehicle?.name} ({rc.vehicle?.type})</td>
                <td className="px-2 py-2 text-right">{rc.perKmRate}</td>
                <td className="px-2 py-2 text-right">{rc.driverAllowance}</td>
                <td className="px-2 py-2 text-right">{rc.nightHaltFee}</td>
                <td className="px-2 py-2 text-right">{rc.waitingFeePerHr}</td>
                <td className="px-2 py-2 text-right">{rc.gstPercent}</td>
                <td className="px-2 py-2">{new Date(rc.effectiveFrom).toLocaleDateString('en-IN')}</td>
                <td className="px-2 py-2 text-right">
                  <button type="button" className="btn-danger" onClick={() => handleDeleteRateCard(rc.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {rateCards.length === 0 && (
              <tr>
                <td colSpan={8} className="py-4 text-center text-slate-400">No rate cards yet</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
