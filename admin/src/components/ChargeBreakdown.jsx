const currency = (value) => `Rs. ${Number(value).toFixed(2)}`;

export default function ChargeBreakdown({ items = [], subtotal, discountPerKm, additionalDiscount, totalKm, gstPercent, taxAmount, advancePaid, totalDue }) {
  const perKmDiscount = Number(discountPerKm || 0) * Number(totalKm || 0);
  return (
    <div className="card">
      <h3 className="mb-3 text-base font-semibold text-slate-900">Charge breakdown</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-500">
            <th className="px-2 py-2 font-medium">Description</th>
            <th className="px-2 py-2 font-medium text-right">Qty</th>
            <th className="px-2 py-2 font-medium text-right">Rate</th>
            <th className="px-2 py-2 font-medium text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.map((item, idx) => (
            <tr key={idx}>
              <td className="px-2 py-2">{item.description}</td>
              <td className="px-2 py-2 text-right">{item.quantity}</td>
              <td className="px-2 py-2 text-right">{currency(item.rate)}</td>
              <td className="px-2 py-2 text-right">{currency(item.amount)}</td>
            </tr>
          ))}
          <tr>
            <td className="px-2 py-2" colSpan={3}>Subtotal</td>
            <td className="px-2 py-2 text-right">{currency(subtotal)}</td>
          </tr>
          {perKmDiscount > 0 && (
            <tr>
              <td className="px-2 py-2" colSpan={3}>Discount ({totalKm}km x {currency(discountPerKm)}/km)</td>
              <td className="px-2 py-2 text-right">- {currency(perKmDiscount)}</td>
            </tr>
          )}
          {Number(additionalDiscount) > 0 && (
            <tr>
              <td className="px-2 py-2" colSpan={3}>Additional discount</td>
              <td className="px-2 py-2 text-right">- {currency(additionalDiscount)}</td>
            </tr>
          )}
          <tr>
            <td className="px-2 py-2" colSpan={3}>GST ({gstPercent}%)</td>
            <td className="px-2 py-2 text-right">{currency(taxAmount)}</td>
          </tr>
          {Number(advancePaid) > 0 && (
            <tr>
              <td className="px-2 py-2" colSpan={3}>Advance paid</td>
              <td className="px-2 py-2 text-right">- {currency(advancePaid)}</td>
            </tr>
          )}
          <tr className="border-t-2 border-slate-200 font-semibold text-slate-900">
            <td className="px-2 py-2" colSpan={3}>Total due</td>
            <td className="px-2 py-2 text-right">{currency(totalDue)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
