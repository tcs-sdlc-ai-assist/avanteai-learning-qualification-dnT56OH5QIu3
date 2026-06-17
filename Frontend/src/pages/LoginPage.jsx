import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button, FormField } from '../components/common';

const DEMO_ACCOUNTS = [
  { email: 'manager@avante.ai', password: 'password123', role: 'Manager' },
  { email: 'qualifications@avante.ai', password: 'password123', role: 'Qualifications' },
  { email: 'sharedservices@avante.ai', password: 'password123', role: 'Shared Services' },
  { email: 'sponsor@avante.ai', password: 'password123', role: 'Sponsor' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Login failed. Please check your credentials and try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <div className="max-w-md w-full bg-white rounded-card shadow-card p-8">
        <h1 className="text-2xl font-bold text-primary-700 text-center mb-2">
          Avante.AI
        </h1>
        <p className="text-sm text-neutral-500 text-center mb-8">
          Learning &amp; Qualification Compliance Assistant
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
          <FormField
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
          <Button
            variant="primary"
            type="submit"
            loading={loading}
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </Button>
        </form>

        {error && (
          <p
            role="alert"
            aria-live="assertive"
            className="mt-4 text-sm text-error text-center"
          >
            {error}
          </p>
        )}

        <div className="mt-6 rounded-md bg-neutral-100 p-4">
          <p className="text-xs font-semibold text-neutral-600 mb-2">
            Demo Accounts:
          </p>
          <ul className="space-y-1">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.email} className="text-xs text-neutral-500">
                <span className="font-medium text-neutral-700">
                  {account.email}
                </span>{' '}
                / {account.password}{' '}
                <span className="text-neutral-400">({account.role})</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
