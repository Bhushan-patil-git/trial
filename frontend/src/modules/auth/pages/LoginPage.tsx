import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuth } from '../../../shared/context/AuthContext';
import { authApi } from '../../../shared/lib/api';
import { Button, Input } from '../../../shared/components/ui';

export default function LoginPage() {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMsg, setForgotMsg] = useState('');
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isSignup) {
        await signup(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email) { setError('Enter your email first'); return; }
    try {
      const res = await authApi.forgotPassword(email) as { message: string };
      setForgotMsg(res.message);
    } catch {
      setForgotMsg('Reset request sent (demo mode)');
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-brand-800 text-white flex-col justify-center px-16">
        <div className="flex items-center gap-3 mb-8">
          <Package size={36} />
          <h1 className="text-3xl font-bold">AssetFlow</h1>
        </div>
        <h2 className="text-2xl font-semibold mb-4">Enterprise Asset & Resource Management</h2>
        <p className="text-brand-200 text-lg leading-relaxed">
          Track, allocate, and maintain your organization's physical assets and shared resources
          through a centralized platform with role-based workflows.
        </p>
        <div className="mt-10 space-y-3 text-brand-200 text-sm">
          <p>Demo: admin@assetflow.com / password123</p>
          <p>Manager: manager@assetflow.com / password123</p>
          <p>Employee: priya@assetflow.com / password123</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <Package size={28} className="text-brand-600" />
            <h1 className="text-2xl font-bold text-slate-900">AssetFlow</h1>
          </div>

          <h2 className="text-2xl font-bold text-slate-900 mb-1">
            {isSignup ? 'Create Account' : 'Welcome back'}
          </h2>
          <p className="text-slate-500 mb-8">
            {isSignup ? 'Sign up as an Employee — roles are assigned by Admin' : 'Sign in to your account'}
          </p>

          {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
          {forgotMsg && <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded-lg text-sm">{forgotMsg}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <Input label="Full Name" value={name} onChange={setName} placeholder="John Doe" required />
            )}
            <Input label="Email" type="email" value={email} onChange={setEmail} placeholder="you@company.com" required />
            <Input label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" required />

            {!isSignup && (
              <button type="button" onClick={handleForgot} className="text-sm text-brand-600 hover:underline">
                Forgot password?
              </button>
            )}

            <Button type="submit" disabled={loading} className="w-full justify-center">
              {loading ? 'Please wait...' : isSignup ? 'Create Employee Account' : 'Sign In'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => { setIsSignup(!isSignup); setError(''); }}
              className="text-brand-600 font-medium hover:underline"
            >
              {isSignup ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

