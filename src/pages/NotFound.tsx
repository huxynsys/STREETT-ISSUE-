import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="space-y-3 py-12 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/" className="text-brand underline">
        Back to the home page
      </Link>
    </div>
  );
}
