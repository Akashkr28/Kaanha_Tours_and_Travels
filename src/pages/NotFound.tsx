import { Link } from 'react-router-dom';
import Seo from '../components/Seo';

export default function NotFound() {
  return (
    <>
      <Seo
        title="Page not found"
        description="The page you are looking for does not exist."
        noindex
      />
      <section className="container-site flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <img
          src="/logo.jpeg"
          alt="Kaanha Tours and Travels logo"
          width={156}
          height={111}
          className="h-28 w-auto"
        />
        <p className="eyebrow mt-6 text-saffron-deep">Error 404</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">This road does not go anywhere</h1>
        <p className="mt-4 max-w-md text-[17px] text-muted">
          The page you were looking for has moved or never existed. Let us get you back on route.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/" className="btn-teal">
            Back to home
          </Link>
          <Link to="/packages" className="btn-outline">
            Browse packages
          </Link>
        </div>
      </section>
    </>
  );
}
