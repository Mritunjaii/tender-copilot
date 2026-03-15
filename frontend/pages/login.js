import { useState } from 'react';
import { useRouter } from 'next/router';
import PublicLayout from '../components/PublicLayout';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout title="Login">
      <div className="flex items-center justify-center min-h-[calc(100vh-120px)] px-4 py-12">
        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/10 border-b border-gray-800 px-8 py-6">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">T</div>
                <span className="font-bold text-white">Tender Intelligence</span>
              </div>
              <h1 className="text-xl font-bold text-white mt-3">Welcome back</h1>
              <p className="text-sm text-gray-400">Sign in to your company account</p>
            </div>

            <div className="p-8 space-y-4">
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <Field label="Email Address" type="email" placeholder="you@company.com" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
                <Field label="Password" type="password" placeholder="••••••••" value={form.password} onChange={(v) => setForm({ ...form, password: v })} required />

                <button
                  type="submit"
                  id="login-submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors shadow-lg shadow-blue-600/20 disabled:opacity-60"
                >
                  {loading ? '⏳ Signing in...' : 'Sign In →'}
                </button>
              </form>

              <p className="text-center text-sm text-gray-500">
                No account?{' '}
                <a href="/register" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                  Register your company
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

function Field({ label, type, placeholder, value, onChange, required }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-400 block mb-1.5">{label}</label>
      <input
        type={type}
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
      />
    </div>
  );
}
