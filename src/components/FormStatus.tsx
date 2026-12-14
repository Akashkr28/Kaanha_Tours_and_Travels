import { useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { Status } from '../hooks/useEnquiry';

/** Announces success / error after submitting a form, and moves focus to the message. */
export default function FormStatus({
  status,
  error,
  successText,
}: {
  status: Status;
  error: string | null;
  successText: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status === 'success' || status === 'error') ref.current?.focus();
  }, [status]);

  if (status !== 'success' && status !== 'error') return null;
  const ok = status === 'success';
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role={ok ? 'status' : 'alert'}
      className={`flex gap-3 rounded-input border p-4 text-[15px] ${
        ok ? 'border-whatsapp/40 bg-whatsapp/10 text-ink' : 'border-red-300 bg-red-50 text-red-900'
      }`}
    >
      {ok ? (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-whatsapp-deep" aria-hidden="true" />
      ) : (
        <AlertCircle className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
      )}
      <p>{ok ? successText : error}</p>
    </div>
  );
}
