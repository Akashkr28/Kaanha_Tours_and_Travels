import { useState } from 'react';
import { submitEnquiry, type EnquiryPayload } from '../lib/api';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export function useEnquiry() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const send = async (payload: EnquiryPayload) => {
    setStatus('loading');
    setError(null);
    setFieldErrors({});
    const res = await submitEnquiry(payload);
    if (res.ok) {
      setStatus('success');
      return true;
    }
    setStatus('error');
    setError(res.error ?? 'Something went wrong.');
    setFieldErrors(res.fieldErrors ?? {});
    return false;
  };

  const reset = () => {
    setStatus('idle');
    setError(null);
    setFieldErrors({});
  };

  return { status, error, fieldErrors, send, reset };
}
