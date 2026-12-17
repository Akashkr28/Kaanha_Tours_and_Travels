import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ChargeBreakdown from '../components/ChargeBreakdown.jsx';
import { getInvoice, updateInvoiceStatus, fetchInvoicePdf, deleteInvoice } from '../api/client.js';

export default function InvoicePreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    try {
      setInvoice(await getInvoice(id));
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleStatusChange = async (status) => {
    try {
      setInvoice(await updateInvoiceStatus(id, status));
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this invoice? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await deleteInvoice(id);
      navigate('/invoices');
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      setDeleting(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const blob = await fetchInvoicePdf(id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${invoice.invoiceNumber}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
      await load();
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setDownloading(false);
    }
  };

  if (error) return <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>;
  if (!invoice) return <p className="text-slate-500">Loading...</p>;

  const { trip, customer } = invoice;

  const statusStyles = {
    DRAFT: 'bg-slate-100 text-slate-700',
    FINAL: 'bg-indigo-100 text-indigo-700',
    SENT: 'bg-brand-100 text-brand-700',
    PAID: 'bg-emerald-100 text-emerald-700',
  };

  const defaultTripSummary = trip?.tripType === 'ROUND_TRIP'
    ? `${trip?.pickupLocation} to ${trip?.dropLocation} and ${trip?.dropLocation} to ${trip?.pickupLocation}`
    : `${trip?.pickupLocation} to ${trip?.dropLocation}`;

  return (
    <div>
      <div className="card">
        <h2 className="mb-1 flex items-center gap-3 text-2xl font-semibold text-brand-900">
          Invoice {invoice.invoiceNumber}
          <span className={`rounded-full px-3 py-0.5 text-xs font-medium ${statusStyles[invoice.status] || statusStyles.DRAFT}`}>
            {invoice.status}
          </span>
        </h2>
        <p className="mb-4 text-sm text-slate-500">Issued: {new Date(invoice.issuedAt).toLocaleDateString('en-IN')}</p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h3 className="mb-1 text-sm font-medium text-slate-500">Bill to</h3>
            <p className="font-medium text-slate-900">{customer?.name}</p>
            {customer?.aliasName && <p className="text-sm text-slate-600">({customer.aliasName})</p>}
            {customer?.address1 || customer?.address2 || customer?.city || customer?.state || customer?.pincode ? (
              <>
                {customer?.address1 && <p className="text-sm text-slate-600">{customer.address1}</p>}
                {customer?.address2 && <p className="text-sm text-slate-600">{customer.address2}</p>}
                {(customer?.city || customer?.state || customer?.pincode) && (
                  <p className="text-sm text-slate-600">{[customer?.city, customer?.state, customer?.pincode].filter(Boolean).join(', ')}</p>
                )}
              </>
            ) : (
              customer?.address && <p className="text-sm text-slate-600">{customer.address}</p>
            )}
            <p className="text-sm text-slate-600">{customer?.phone}</p>
            <p className="text-sm text-slate-600">{customer?.email}</p>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-medium text-slate-500">Trip</h3>
            <p className="font-medium text-slate-900">{trip?.tripSummary || defaultTripSummary}</p>
            <p className="text-sm text-slate-600">{new Date(trip?.startDate).toLocaleDateString('en-IN')} - {new Date(trip?.endDate).toLocaleDateString('en-IN')}</p>
            <p className="text-sm text-slate-600">Vehicle: {trip?.vehicle?.name} ({trip?.vehicle?.type})</p>
            {trip?.vehicle?.registration && (
              <p className="text-sm text-slate-600">Vehicle No.: {trip.vehicle.registration}</p>
            )}
            <p className="text-sm text-slate-600">Driver: {trip?.driver?.name || '-'}</p>
            <p className="text-sm text-slate-600">Trip type: {trip?.tripType === 'ROUND_TRIP' ? 'Round Trip' : 'One Way'}</p>
            {Number(trip?.endKm) > 0 && (
              <>
                <p className="text-sm text-slate-600">Start KM: {trip.startKm ?? 0}</p>
                <p className="text-sm text-slate-600">Stop KM: {trip.endKm}</p>
              </>
            )}
            <p className="text-sm text-slate-600">Total distance: {trip?.totalKm} km</p>
          </div>
        </div>
      </div>

      <ChargeBreakdown
        items={invoice.items}
        subtotal={invoice.subtotal}
        discountPerKm={invoice.discountPerKm}
        additionalDiscount={invoice.additionalDiscount}
        totalKm={trip?.totalKm}
        gstPercent={invoice.gstPercent}
        taxAmount={invoice.taxAmount}
        advancePaid={invoice.advancePaid}
        totalDue={invoice.totalDue}
      />

      {invoice.paymentTerms && (
        <div className="card">
          <h3 className="mb-2 text-base font-semibold text-slate-900">Payment terms</h3>
          <p className="text-sm text-slate-600">{invoice.paymentTerms}</p>
        </div>
      )}

      <div className="flex gap-3">
        <button type="button" className="btn-primary" onClick={handleDownload} disabled={downloading}>
          {downloading ? 'Preparing PDF...' : 'Download PDF'}
        </button>
        {(invoice.status === 'DRAFT' || invoice.status === 'FINAL') && (
          <button type="button" className="btn-secondary" onClick={() => handleStatusChange('SENT')}>Mark as sent</button>
        )}
        {invoice.status !== 'PAID' && (
          <button type="button" className="btn-secondary" onClick={() => handleStatusChange('PAID')}>Mark as paid</button>
        )}
        <Link to={`/invoices/${id}/edit`} className="btn-secondary">Edit</Link>
        <button type="button" className="btn-danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
