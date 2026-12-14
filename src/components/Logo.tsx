import { Link } from 'react-router-dom';
import { site } from '../data/site';

/** Brand logo (same artwork as the billing software, public/logo.jpeg) with the business name. */
export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="flex min-h-tap items-center gap-3 rounded-input text-white"
      aria-label={`${site.name}, home`}
    >
      {/* The artwork has a white background, so it sits on a white badge */}
      <span className="flex h-12 shrink-0 items-center rounded-[10px] bg-white px-1.5 shadow-sm">
        <img src="/logo.jpeg" alt="" width={62} height={44} className="h-11 w-auto" />
      </span>
      <span className="font-heading text-[16px] font-bold leading-tight sm:text-lg">
        Kaanha <span className="text-saffron">Tours</span> and Travels
      </span>
    </Link>
  );
}
