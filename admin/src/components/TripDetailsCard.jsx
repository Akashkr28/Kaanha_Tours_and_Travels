export default function TripDetailsCard({ trip, onChange, options }) {
  const { customers = [], drivers = [], vehicles = [] } = options || {};

  const set = (field) => (e) => {
    const value = e.target.value;
    const updated = { ...trip, [field]: value };

    if (field === 'startKm' || field === 'endKm') {
      const start = Number(field === 'startKm' ? value : trip.startKm) || 0;
      const end = Number(field === 'endKm' ? value : trip.endKm) || 0;
      const total = Math.max(0, end - start);
      updated.totalKm = String(Math.round(total * 100) / 100);
    }

    onChange(updated);
  };

  return (
    <div className="card">
      <h2 className="mb-4 text-base font-semibold text-slate-900">Trip details</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label">Customer</label>
          <select className="field-input" value={trip.customerId} onChange={set('customerId')}>
            <option value="">-- New customer --</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {!trip.customerId && (
          <>
            <div>
              <label className="field-label">New customer name</label>
              <input className="field-input" value={trip.customerName} onChange={set('customerName')} />
            </div>
            <div>
              <label className="field-label">New customer phone</label>
              <input className="field-input" value={trip.customerPhone} onChange={set('customerPhone')} />
            </div>
          </>
        )}

        <div>
          <label className="field-label">Driver</label>
          <select className="field-input" value={trip.driverId} onChange={set('driverId')}>
            <option value="">-- New / none --</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        {!trip.driverId && (
          <div>
            <label className="field-label">New driver name</label>
            <input className="field-input" value={trip.driverName} onChange={set('driverName')} />
          </div>
        )}

        <div>
          <label className="field-label">Vehicle</label>
          <select className="field-input" value={trip.vehicleId} onChange={set('vehicleId')}>
            <option value="">Select vehicle</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>{v.name} ({v.type})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="field-label">Trip type</label>
          <select className="field-input" value={trip.tripType} onChange={set('tripType')}>
            <option value="ONE_WAY">One Way Trip</option>
            <option value="ROUND_TRIP">Round Trip</option>
          </select>
        </div>

        <div>
          <label className="field-label">Pickup location</label>
          <input className="field-input" value={trip.pickupLocation} onChange={set('pickupLocation')} />
        </div>

        <div>
          <label className="field-label">{trip.tripType === 'ROUND_TRIP' ? 'Destination' : 'Drop location'}</label>
          <input className="field-input" value={trip.dropLocation} onChange={set('dropLocation')} />
          {trip.tripType === 'ROUND_TRIP' && (
            <p className="mt-1 text-xs text-slate-500">The vehicle returns to the pickup location after this point.</p>
          )}
        </div>

        <div>
          <label className="field-label">Route / via (optional)</label>
          <input className="field-input" value={trip.route} onChange={set('route')} placeholder="e.g. Jaipur - Pushkar - Udaipur" />
        </div>

        <div>
          <label className="field-label">Start date</label>
          <input type="date" className="field-input" value={trip.startDate} onChange={set('startDate')} />
        </div>

        <div>
          <label className="field-label">End date</label>
          <input type="date" className="field-input" value={trip.endDate} onChange={set('endDate')} />
        </div>

        <div>
          <label className="field-label">Starting KM</label>
          <input type="number" min="0" step="0.01" className="field-input" value={trip.startKm} onChange={set('startKm')} />
        </div>

        <div>
          <label className="field-label">Stop KM</label>
          <input type="number" min="0" step="0.01" className="field-input" value={trip.endKm} onChange={set('endKm')} />
        </div>

        <div>
          <label className="field-label">Total KM</label>
          <input type="number" className="field-input bg-slate-50" value={trip.totalKm} readOnly />
        </div>

        <div>
          <label className="field-label">Night halts</label>
          <input type="number" min="0" className="field-input" value={trip.nightHalts} onChange={set('nightHalts')} />
        </div>

        <div>
          <label className="field-label">Waiting hours (beyond free limit)</label>
          <input type="number" min="0" step="0.5" className="field-input" value={trip.waitingHours} onChange={set('waitingHours')} />
        </div>

        <div>
          <label className="field-label">Toll charges</label>
          <input type="number" min="0" className="field-input" value={trip.tollCharges} onChange={set('tollCharges')} />
        </div>

        <div>
          <label className="field-label">Parking charges</label>
          <input type="number" min="0" className="field-input" value={trip.parkingCharges} onChange={set('parkingCharges')} />
        </div>

        <div>
          <label className="field-label">Permit charges</label>
          <input type="number" min="0" className="field-input" value={trip.permitCharges} onChange={set('permitCharges')} />
        </div>

        <div className="sm:col-span-2">
          <label className="field-label">Notes</label>
          <textarea rows={2} className="field-input" value={trip.notes} onChange={set('notes')} />
        </div>
      </div>
    </div>
  );
}
