import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TripDetailsCard from '../components/TripDetailsCard.jsx';
import AISuggestionsPanel from '../components/AISuggestionsPanel.jsx';
import {
  getTripOptions,
  createTrip,
  createInvoice,
  getTripSummary,
  getAnomalyCheck,
  getExtraChargeSuggestions,
} from '../api/client.js';

const emptyTrip = {
  customerId: '',
  customerName: '',
  customerPhone: '',
  driverId: '',
  driverName: '',
  vehicleId: '',
  tripType: 'ONE_WAY',
  pickupLocation: '',
  dropLocation: '',
  route: '',
  startDate: '',
  endDate: '',
  startKm: '0',
  endKm: '0',
  totalKm: '0',
  nightHalts: '0',
  waitingHours: '0',
  tollCharges: '0',
  parkingCharges: '0',
  permitCharges: '0',
  notes: '',
};

export default function TripForm() {
  const navigate = useNavigate();
  const [options, setOptions] = useState({ customers: [], drivers: [], vehicles: [] });
  const [trip, setTrip] = useState(emptyTrip);
  const [extraItems, setExtraItems] = useState([]);
  const [discountPerKm, setDiscountPerKm] = useState('0');
  const [additionalDiscount, setAdditionalDiscount] = useState('0');
  const [advancePaid, setAdvancePaid] = useState('0');
  const [nightHaltRate, setNightHaltRate] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Payment due within 7 days. Thank you for your business!');

  const [ai, setAi] = useState({ tripSummary: '', anomalies: null, suggestions: [] });
  const [aiLoading, setAiLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getTripOptions().then(setOptions).catch((err) => setError(err.message));
  }, []);

  const handleAIRefresh = async () => {
    setAiLoading(true);
    setError('');
    try {
      const payload = { ...trip };
      const [summaryRes, anomalyRes, suggestionsRes] = await Promise.all([
        getTripSummary(payload),
        getAnomalyCheck(payload),
        getExtraChargeSuggestions(payload),
      ]);
      setAi({
        tripSummary: summaryRes.summary,
        anomalies: anomalyRes,
        suggestions: suggestionsRes.suggestions || [],
      });
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddSuggestion = (suggestion) => {
    setExtraItems((items) => [...items, { description: suggestion.description, rate: '0' }]);
  };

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
      const createdTrip = await createTrip({
        ...trip,
        customerId: trip.customerId || undefined,
        driverId: trip.driverId || undefined,
        vehicleId: trip.vehicleId,
        totalKm: Number(trip.totalKm),
        startKm: Number(trip.startKm) || 0,
        endKm: Number(trip.endKm) || 0,
        nightHalts: Number(trip.nightHalts),
        waitingHours: Number(trip.waitingHours),
        tollCharges: Number(trip.tollCharges),
        parkingCharges: Number(trip.parkingCharges),
        permitCharges: Number(trip.permitCharges),
        tripSummary: ai.tripSummary || undefined,
      });

      const invoice = await createInvoice({
        tripId: createdTrip.id,
        extraItems: extraItems
          .filter((item) => item.description.trim())
          .map((item) => ({ description: item.description, rate: Number(item.rate) || 0 })),
        discountPerKm: Number(discountPerKm) || 0,
        additionalDiscount: Number(additionalDiscount) || 0,
        advancePaid: Number(advancePaid) || 0,
        paymentTerms,
        nightHaltRate: nightHaltRate !== '' ? Number(nightHaltRate) : undefined,
      });

      navigate(`/invoices/${invoice.id}`);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="mb-4 text-2xl font-semibold text-brand-900">New trip</h2>
      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      <TripDetailsCard trip={trip} onChange={setTrip} options={options} />

      <AISuggestionsPanel
        loading={aiLoading}
        tripSummary={ai.tripSummary}
        anomalies={ai.anomalies}
        suggestions={ai.suggestions}
        addedDescriptions={extraItems.map((i) => i.description)}
        onRefresh={handleAIRefresh}
        onAddSuggestion={handleAddSuggestion}
      />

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
          {submitting ? 'Generating invoice...' : 'Create trip & generate invoice'}
        </button>
      </div>
    </form>
  );
}
