import { useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo';
import PageBanner from '../components/PageBanner';
import TripPlanner from '../components/TripPlanner';

/**
 * /plan-trip — the trip planner on its own page. Accepts
 * ?stops=deoghar,basukinath&days=3&return=0&date=2026-12-24&travellers=4
 * (used by "Customise this trip" and the home page "Get my fare" bar).
 */
export default function PlanTrip() {
  const [params] = useSearchParams();
  const stops = (params.get('stops') ?? '').split(',').filter(Boolean);
  const daysParam = Number(params.get('days'));
  const travellersParam = Number(params.get('travellers'));
  const initial = {
    stops,
    days: Number.isInteger(daysParam) && daysParam > 0 ? daysParam : undefined,
    returnHome: params.get('return') !== '0',
    date: params.get('date') ?? undefined,
    travellers:
      Number.isInteger(travellersParam) && travellersParam > 0 ? travellersParam : undefined,
  };

  return (
    <>
      <Seo
        title="Build your own trip from Jamshedpur"
        description="Plan a road trip from Jamshedpur: pick your stops, see the approximate distance and days, and get an instant fare estimate for your car."
      />
      <PageBanner
        title="Build your own trip"
        intro="Pick the places you want to visit, and see the approximate distance, the days you'll need and an instant fare estimate."
        crumbs={[{ label: 'Plan a trip' }]}
      />
      {/* Remount when the link changes (e.g. a different package's "Customise" button) */}
      <TripPlanner key={params.toString()} initial={initial} showIntro={false} headingLevel={2} />
    </>
  );
}
