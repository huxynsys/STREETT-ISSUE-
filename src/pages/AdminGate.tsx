import { useState, type FormEvent } from 'react';
import { Outlet } from 'react-router-dom';

const SESSION_KEY = 'si.admin';

/**
 * Temporary passcode gate. The passcode ships in the browser bundle, so this only
 * hides the admin UI. Supabase Auth with an admin role replaces it.
 */
export function AdminGate() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(SESSION_KEY) === '1');
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (authed) return <Outlet />;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const passcode = import.meta.env.VITE_ADMIN_PASSCODE as string | undefined;
    if (!passcode) {
      setError('The admin passcode is not configured.');
    } else if (input === passcode) {
      sessionStorage.setItem(SESSION_KEY, '1');
      setAuthed(true);
    } else {
      setError('Wrong passcode.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-3 rounded-xl border border-line bg-surface shadow-sm p-6">
      <h1 className="text-xl font-bold">Admin sign in</h1>
      <div>
        <label htmlFor="passcode" className="mb-1 block text-sm font-medium">
          Passcode
        </label>
        <input
          id="passcode"
          type="password"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full rounded border border-line p-2"
          autoComplete="off"
        />
      </div>
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <button type="submit" className="w-full rounded bg-brand px-4 py-2 font-medium text-ink">
        Enter
      </button>
    </form>
  );
}
