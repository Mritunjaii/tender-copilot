import { useState } from 'react';
import { useRouter } from 'next/router';
import PublicLayout from '../components/PublicLayout';
import { useAuth } from '../context/AuthContext';

const SECTORS = ['IT Services', 'Construction', 'Healthcare', 'Renewable Energy', 'Telecom', 'Education', 'Environmental', 'Manufacturing', 'Consulting', 'Other'];
const CERTS   = ['ISO 9001', 'ISO 14001', 'ISO 27001', 'MSME', 'NABL Accreditation', 'CMMI Level 3', 'BIS Certification'];

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [form, setForm] = useState({
    company_name: '', email: '', password: '', confirmPassword: '',
    gstin: '', company_type: 'Private Limited',
    sector: [], certifications: [],
    experience_years: '', annual_turnover_crore: '',
    location: { city: '', state: '', country: 'India' },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const set = (field, val) => setForm((p) => ({ ...p, [field]: val }));
  const setLoc = (field, val) => setForm((p) => ({ ...p, location: { ...p.location, [field]: val } }));
  const toggleArr = (field, item) =>
    setForm((p) => ({ ...p, [field]: p[field].includes(item) ? p[field].filter((v) => v !== item) : [...p[field], item] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setError('');
    setLoading(true);
    try {
      await register({
        company_name: form.company_name, email: form.email, password: form.password,
        gstin: form.gstin, company_type: form.company_type, sector: form.sector,
        certifications: form.certifications, location: form.location,
        experience_years: Number(form.experience_years) || 0,
        annual_turnover_crore: Number(form.annual_turnover_crore) || 0,
      });
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout title="Register Company">
      <div className="flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/10 border-b border-gray-800 px-8 py-6">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">T</div>
                <span className="font-bold text-white">Tender Intelligence</span>
              </div>
              <h1 className="text-xl font-bold text-white mt-3">Register Your Company</h1>
              <p className="text-sm text-gray-400">Create an account to get personalized tender recommendations</p>
            </div>

            <div className="p-8">
              {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-5">{error}</div>}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Account */}
                <Section title="🔐 Account Details">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Company Name *" placeholder="Reliance Industries Ltd" value={form.company_name} onChange={(v) => set('company_name', v)} required />
                    <Field label="Email Address *" type="email" placeholder="you@company.com" value={form.email} onChange={(v) => set('email', v)} required />
                    <Field label="Password *" type="password" placeholder="Min 6 characters" value={form.password} onChange={(v) => set('password', v)} required />
                    <Field label="Confirm Password *" type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={(v) => set('confirmPassword', v)} required />
                  </div>
                </Section>

                {/* Company */}
                <Section title="🏢 Company Profile">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="GSTIN *" placeholder="27AABCI6363G1ZJ" value={form.gstin} onChange={(v) => set('gstin', v.toUpperCase())} required />
                    <div>
                      <label className="text-xs font-medium text-gray-400 block mb-1.5">Company Type</label>
                      <select value={form.company_type} onChange={(e) => set('company_type', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500">
                        {['Private Limited','Public Limited','LLP','Partnership','Proprietorship','OPC','Government','NGO','Other'].map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <Field label="Experience (years)" type="number" placeholder="5" value={form.experience_years} onChange={(v) => set('experience_years', v)} />
                    <Field label="Annual Turnover (₹ Crore)" type="number" placeholder="10.5" value={form.annual_turnover_crore} onChange={(v) => set('annual_turnover_crore', v)} />
                    <Field label="City" placeholder="Mumbai" value={form.location.city} onChange={(v) => setLoc('city', v)} />
                    <Field label="State" placeholder="Maharashtra" value={form.location.state} onChange={(v) => setLoc('state', v)} />
                  </div>
                </Section>

                {/* Sectors */}
                <Section title="🏭 Sectors">
                  <div className="flex flex-wrap gap-2">
                    {SECTORS.map((s) => (
                      <button key={s} type="button" onClick={() => toggleArr('sector', s)} className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${form.sector.includes(s) ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </Section>

                {/* Certifications */}
                <Section title="🏅 Certifications">
                  <div className="flex flex-wrap gap-2">
                    {CERTS.map((c) => (
                      <button key={c} type="button" onClick={() => toggleArr('certifications', c)} className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${form.certifications.includes(c) ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'}`}>
                        {c}
                      </button>
                    ))}
                  </div>
                </Section>

                <button type="submit" id="register-submit" disabled={loading} className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm transition-colors shadow-xl shadow-blue-600/20 disabled:opacity-60">
                  {loading ? '⏳ Registering...' : '🚀 Create Company Account'}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Already have an account?{' '}
                  <a href="/login" className="text-blue-400 hover:text-blue-300 font-medium">Sign in</a>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <div className="text-xs font-semibold text-gray-400 mb-3">{title}</div>
      {children}
    </div>
  );
}

function Field({ label, type = 'text', placeholder, value, onChange, required }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-400 block mb-1.5">{label}</label>
      <input
        type={type} required={required} placeholder={placeholder} value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
      />
    </div>
  );
}
