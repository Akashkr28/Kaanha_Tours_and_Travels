import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteRentBill, fetchRentBillPdf, getRentBill, getRentBillUpiQr, updateRentPayment } from '../api/client.js';

const fmt = (v) => `Rs. ${Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const date = (d) => new Date(d).toLocaleDateString('en-IN');

export default function DriverRentView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [received, setReceived] = useState('');
  const [paidOn, setPaidOn] = useState(new Date().toISOString().slice(0, 10));
  const [upiQr, setUpiQr] = useState(null);

  // Scan-to-pay QR for unpaid bills (refreshes when the amount or payment status changes)
  useEffect(() => {
    if (!bill || bill.paymentStatus !== 'PENDING') {
      setUpiQr(null);
      return;
    }
    getRentBillUpiQr(id).then(setUpiQr).catch(() => setUpiQr(null));
  }, [id, bill?.paymentStatus, bill?.totalDue]);

  useEffect(() => {
    getRentBill(id)
      .then((b) => {
        setBill(b);
        setReceived(String(b.paymentStatus === 'RECEIVED' ? b.amountReceived : b.totalDue));
      })
      .catch((err) => setError(err.response?.data?.error || err.message));
  }, [id]);

  const run = async (label, fn) => {
    setBusy(label);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setBusy('');
    }
  };

  const download = () =>
    run('pdf', async () => {
      const blob = await fetchRentBillPdf(id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${bill.billNumber}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    });

  const markReceived = () =>
    run('pay', async () =>
      setBill(await updateRentPayment(id, { paymentStatus: 'RECEIVED', amountReceived: Number(received || 0), paidAt: paidOn })),
    );
  const markPending = () => run('pay', async () => setBill(await updateRentPayment(id, { paymentStatus: 'PENDING' })));

  const remove = () => {
    if (!window.confirm('Delete this car rent bill? This cannot be undone.')) return;
    run('delete', async () => {
      await deleteRentBill(id);
      navigate('/driver-rent');
    });
  };

  if (error && !bill) return <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>;
  if (!bill) return <p className="text-slate-500">Loading...</p>;

  const isPaid = bill.paymentStatus === 'RECEIVED';

  return (
    <div>
      <Link to="/driver-rent" className="text-sm text-brand-600 hover:underline">← Driver car rent</Link>
      {error && <div className="my-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

      <div className="card mt-2">
        <h2 className="mb-1 flex flex-wrap items-center gap-3 text-2xl font-semibold text-brand-900">
          Car rent bill {bill.billNumber}
          <span className={`rounded-full px-3 py-0.5 text-xs font-medium ${isPaid ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>
            {isPaid ? 'Received' : 'Pending'}
          </span>
        </h2>
        <p className="mb-4 text-sm text-slate-500">Issued: {date(bill.issuedAt)}</p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h3 className="mb-1 text-sm font-medium text-slate-500">Bill to (driver)</h3>
            <p className="font-medium text-slate-900">{bill.driver?.name}</p>
            {bill.driver?.phone && <p className="text-sm text-slate-600">{bill.driver.phone}</p>}
            {bill.driver?.licenseNo && <p className="text-sm text-slate-600">Licence: {bill.driver.licenseNo}</p>}
            {bill.purpose && (
              <p className="mt-2 text-sm text-slate-700">
                <span className="font-medium">Purpose:</span> {bill.purpose}
              </p>
            )}
          </div>
          <div>
            <h3 className="mb-1 text-sm font-medium text-slate-500">Car</h3>
            <p className="font-medium text-slate-900">{bill.vehicle ? `${bill.vehicle.name} (${bill.vehicle.type})` : '—'}</p>
            {bill.vehicle?.registration && <p className="text-sm text-slate-600">Vehicle No.: {bill.vehicle.registration}</p>}
            <p className="text-sm text-slate-600">{date(bill.startDate)} – {date(bill.endDate)} · {bill.days} day{bill.days === 1 ? '' : 's'}</p>
          </div>
        </div>

        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-slate-500">
              <th className="px-2 py-2 font-medium">Description</th>
              <th className="px-2 py-2 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-2 py-2">Car rent ({bill.days} days × {fmt(bill.ratePerDay)})</td>
              <td className="px-2 py-2 text-right">{fmt(bill.rentAmount)}</td>
            </tr>
            {bill.tolls.map((t) => (
              <tr key={t.id}>
                <td className="px-2 py-2">Toll: {t.description}</td>
                <td className="px-2 py-2 text-right">{fmt(t.amount)}</td>
              </tr>
            ))}
            {bill.advancePaid > 0 && (
              <tr>
                <td className="px-2 py-2">Advance received</td>
                <td className="px-2 py-2 text-right">– {fmt(bill.advancePaid)}</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-300 font-semibold">
              <td className="px-2 py-2">Total due</td>
              <td className="px-2 py-2 text-right">{fmt(bill.totalDue)}</td>
            </tr>
          </tfoot>
        </table>
        {bill.notes && <p className="mt-3 text-sm text-slate-600"><strong>Notes:</strong> {bill.notes}</p>}

        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={download} disabled={busy === 'pdf'}>
            {busy === 'pdf' ? 'Preparing…' : 'Download PDF'}
          </button>
          <Link to={`/driver-rent/${bill.id}/edit`} className="btn-secondary">Edit</Link>
          <button type="button" className="btn-danger" onClick={remove} disabled={busy === 'delete'}>Delete</button>
        </div>
      </div>

      <div className="card">
        <h3 className="mb-3 text-base font-semibold text-slate-900">Payment</h3>
        {isPaid ? (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-emerald-700">
              Received {fmt(bill.amountReceived)}{bill.paidAt ? ` on ${date(bill.paidAt)}` : ''}.
            </span>
            <button type="button" className="text-brand-600 hover:underline" onClick={markPending} disabled={busy === 'pay'}>
              Mark as pending again
            </button>
          </div>
        ) : (
          <>
          {upiQr?.available && (
            <div className="mb-4 flex flex-wrap items-center gap-4 rounded-md border border-slate-200 bg-slate-50 p-3">
              {/* SVG generated on our own server by the qrcode library */}
              <div className="h-40 w-40 shrink-0 bg-white p-1" dangerouslySetInnerHTML={{ __html: upiQr.svg }} />
              <div className="text-sm text-slate-700">
                <p className="text-base font-semibold text-slate-900">Scan to pay {fmt(upiQr.amount)}</p>
                <p>UPI ID: <span className="font-mono">{upiQr.upiId}</span></p>
                <p className="mt-1 text-xs text-slate-500">Any UPI app fills in the amount and bill number.</p>
              </div>
            </div>
          )}
          {upiQr && !upiQr.available && upiQr.reason === 'no-upi-id' && (
            <p className="mb-3 text-xs text-slate-500">
              Tip: add your UPI ID in <Link to="/settings" className="text-brand-600 hover:underline">Settings</Link> to show a scan-to-pay QR here and on the PDF.
            </p>
          )}
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="field-label" htmlFor="received">Amount received (Rs.)</label>
              <input id="received" type="number" min="0" className="field-input w-40" value={received} onChange={(e) => setReceived(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="paidOn">Received on</label>
              <input id="paidOn" type="date" className="field-input" value={paidOn} onChange={(e) => setPaidOn(e.target.value)} />
            </div>
            <button type="button" className="btn-primary" onClick={markReceived} disabled={busy === 'pay'}>
              Mark as received
            </button>
          </div>
          </>
        )}
      </div>
    </div>
  );
}
