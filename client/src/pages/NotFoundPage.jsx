import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="flex min-h-screen items-center justify-center bg-stone-100 px-4">
    <div className="panel max-w-lg p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Page Not Found</p>
      <h1 className="mt-3 text-3xl font-semibold text-stone-900">This route does not exist.</h1>
      <p className="mt-4 text-sm text-stone-600">Return to the dashboard or sign in again to continue working with the OCR-based exam entry system.</p>
      <div className="mt-6 flex justify-center">
        <Link to="/" className="primary-button">
          Go Home
        </Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
