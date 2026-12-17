export default function AISuggestionsPanel({
  loading,
  tripSummary,
  anomalies,
  suggestions = [],
  addedDescriptions = [],
  onRefresh,
  onAddSuggestion,
}) {
  return (
    <div className="card">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900">AI assist</h3>
        <button type="button" className="btn-secondary" onClick={onRefresh} disabled={loading}>
          {loading ? 'Thinking...' : 'Get AI suggestions'}
        </button>
      </div>

      {tripSummary && (
        <div className="mb-4">
          <label className="field-label">Trip summary (for invoice header)</label>
          <input className="field-input bg-slate-50" value={tripSummary} readOnly />
        </div>
      )}

      {anomalies?.hasAnomalies && (
        <div className="mb-3 space-y-2">
          {anomalies.flags.map((flag, idx) => (
            <div key={idx} className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              <span className="font-medium">Anomaly: </span>{flag.message}
            </div>
          ))}
        </div>
      )}

      {suggestions.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-medium text-slate-700">Suggested extra charges</h4>
          <div className="space-y-2">
            {suggestions.map((s, idx) => {
              const added = addedDescriptions.includes(s.description);
              return (
                <div key={idx} className="rounded-md border border-brand-200 bg-brand-50 px-3 py-2 text-sm">
                  <p className="font-medium text-slate-900">{s.description}</p>
                  <p className="mt-0.5 text-slate-600">{s.reason}</p>
                  <button
                    type="button"
                    className="btn-secondary mt-2"
                    disabled={added}
                    onClick={() => onAddSuggestion(s)}
                  >
                    {added ? 'Added' : 'Add as line item'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
