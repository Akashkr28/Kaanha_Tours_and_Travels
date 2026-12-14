import { useEffect, useState } from 'react';
import type { VehicleFare } from '../lib/fare';

export type FaresState =
  | { status: 'loading'; fares: VehicleFare[] }
  | { status: 'ready'; fares: VehicleFare[] }
  | { status: 'unavailable'; fares: VehicleFare[] };

// One request per page view, shared by every component that needs the rates
let cached: Promise<VehicleFare[]> | null = null;

function loadFares(): Promise<VehicleFare[]> {
  cached ??= fetch('/api/fares')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((data: { fares?: VehicleFare[] }) => data.fares ?? [])
    .catch((err) => {
      cached = null; // allow a retry on the next page
      throw err;
    });
  return cached;
}

/** Live customer rates from the billing Rate Cards (GET /api/fares). */
export function useFares(): FaresState {
  const [state, setState] = useState<FaresState>({ status: 'loading', fares: [] });
  useEffect(() => {
    let cancelled = false;
    loadFares()
      .then((fares) => {
        if (!cancelled) setState({ status: fares.length ? 'ready' : 'unavailable', fares });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'unavailable', fares: [] });
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}
