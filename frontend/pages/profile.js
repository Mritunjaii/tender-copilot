import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { createUser, updateUser, verifyUserGST } from '../services/api';

const SECTORS = [
  'IT Services', 'Construction', 'Healthcare', 'Renewable Energy', 'Telecom',
  'Education', 'Defence', 'Agriculture', 'Environmental', 'Manufacturing',
  'Consulting', 'Logistics', 'Finance', 'Retail', 'Other',
];

const CERTIFICATIONS = [
  'ISO 9001', 'ISO 14001', 'ISO 27001', 'ISO 13485', 'NABL Accreditation',
  'MSME', 'CMMI Level 3', 'CMMI Level 5', 'BIS Certification', 'TRAI Registration',
];

const COMPANY_TYPES = [
  'Private Limited', 'Public Limited', 'LLP', 'Partnership',
  'Proprietorship', 'OPC', 'Government', 'NGO', 'Other',
];

export default function ProfilePage() {
  const { user: authUser, updateUser: updateAuthUser } = useAuth();

  const [form, setForm] = useState({
    company_name: '', gstin: '', company_type: 'Private Limited',
    sector: [], experience_years: '', annual_turnover_crore: '',
    certifications: [], services: '', email: '', phone: '',
    location: { city: '', state: '', country: 'India' },
  });
  const [saving, setSaving]       = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [savedUser, setSavedUser] = useState(null);
  const [gstResult, setGstResult] = useState(null);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');

  // Pre-fill from auth user if available
  useEffect(() => {
    if (authUser) {
      setSavedUser(authUser);
      setForm({
        company_name:        authUser.company_name || '',
        gstin:               authUser.gstin || '',
        company_type:        authUser.company_type || 'Private Limited',
        sector:              authUser.sector || [],
        experience_years:    authUser.experience_years || '',
        annual_turnover_crore: authUser.annual_turnover_crore || '',
        certifications:      authUser.certifications || [],
        services:            (authUser.services || []).join(', '),
        email:               authUser.email || '',
        phone:               authUser.phone || '',
        location:            authUser.location || { city: '', state: '', country: 'India' },
      });
    }
  }, [authUser]);

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const handleLocationChange = (field, value) => setForm((prev) => ({ ...prev, location: { ...prev.location, [field]: value } }));
  const toggleArrayItem = (field, item) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(item) ? prev[field].filter((v) => v !== item) : [...prev[field], item],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        experience_years: Number(form.experience_years) || 0,
        annual_turnover_crore: Number(form.annual_turnover_crore) || 0,
        services: form.services.split(',').map((s) => s.trim()).filter(Boolean),
      };
      let res;
      if (savedUser?._id) {
        res = await updateUser(savedUser._id, payload);
        setSavedUser(res.data.data);
        updateAuthUser(res.data.data);
      } else {
        res = await createUser(payload);
        setSavedUser(res.data.data);
        updateAuthUser(res.data.data);
      }
      setSuccess('✅ Company profile saved successfully!');
      localStorage.setItem('tip_user', JSON.stringify(res.data.data));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyGST = async () => {
    if (!savedUser?._id) { setError('Save profile first.'); return; }
    setVerifying(true);
    setGstResult(null);
    try {
      const res = await verifyUserGST(savedUser._id);
      setGstResult(res.data);
      setSavedUser(res.data.profile);
      updateAuthUser(res.data.profile);
      localStorage.setItem('tip_user', JSON.stringify(res.data.profile));
    } catch (err) {
      setError('GST verification failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setVerifying(false);
    }
  };

  return (
    <Layout title="My Profile">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">Company Profile</h1>
        <p className="text-gray-400">Manage your company details to get accurate tender recommendations.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Card title="🏢 Basic Information">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField label="Company Name *" placeholder="Reliance Industries Ltd" value={form.company_name} onChange={(v) => handleChange('company_name', v)} required />
                <InputField label="GSTIN *" placeholder="27AABCI6363G1ZJ" value={form.gstin} onChange={(v) => handleChange('gstin', v.toUpperCase())} required />
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1.5">Company Type</label>
                  <select value={form.company_type} onChange={(e) => handleChange('company_type', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500">
                    {COMPANY_TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <InputField label="Email" type="email" placeholder="contact@company.com" value={form.email} onChange={(v) => handleChange('email', v)} />
                <InputField label="Experience (Years)" type="number" placeholder="5" value={form.experience_years} onChange={(v) => handleChange('experience_years', v)} />
                <InputField label="Annual Turnover (₹ Crore)" type="number" placeholder="10.5" value={form.annual_turnover_crore} onChange={(v) => handleChange('annual_turnover_crore', v)} />
              </div>
              <InputField className="mt-4" label="Services Offered (comma-separated)" placeholder="Web Development, Cloud Services" value={form.services} onChange={(v) => handleChange('services', v)} />
            </Card>

            <Card title="📍 Location">
              <div className="grid grid-cols-3 gap-4">
                <InputField label="City" placeholder="Mumbai" value={form.location.city} onChange={(v) => handleLocationChange('city', v)} />
                <InputField label="State" placeholder="Maharashtra" value={form.location.state} onChange={(v) => handleLocationChange('state', v)} />
                <InputField label="Country" placeholder="India" value={form.location.country} onChange={(v) => handleLocationChange('country', v)} />
              </div>
            </Card>

            <Card title="🏭 Sectors">
              <div className="flex flex-wrap gap-2">
                {SECTORS.map((s) => (
                  <button key={s} type="button" onClick={() => toggleArrayItem('sector', s)}
                    className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${form.sector.includes(s) ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </Card>

            <Card title="🏅 Certifications">
              <div className="flex flex-wrap gap-2">
                {CERTIFICATIONS.map((c) => (
                  <button key={c} type="button" onClick={() => toggleArrayItem('certifications', c)}
                    className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${form.certifications.includes(c) ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'}`}>
                    {c}
                  </button>
                ))}
              </div>
            </Card>

            {error   && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">{error}</div>}
            {success && <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-3 rounded-xl">{success}</div>}

            <button type="submit" disabled={saving} className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm disabled:opacity-60">
              {saving ? '⏳ Saving...' : '💾 Save Profile'}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <Card title="🔐 GST Verification">
            <p className="text-xs text-gray-400 mb-4">Verify your GSTIN to unlock advanced matching.</p>
            <button onClick={handleVerifyGST} disabled={verifying || !savedUser}
              className={`w-full py-2.5 rounded-xl text-sm font-semibold transition-all ${savedUser ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-gray-800 text-gray-500 cursor-not-allowed'}`}>
              {verifying ? '⏳ Verifying...' : savedUser?.gst_verified ? '✅ GST Verified' : '🔍 Verify GST'}
            </button>
            {gstResult?.gst_data && (
              <div className="mt-4 space-y-2 text-sm">
                <InfoRow label="Status" value={gstResult.gst_data.gst_status} />
                <InfoRow label="Company" value={gstResult.gst_data.company_name} />
                <InfoRow label="Registered" value={gstResult.gst_data.registration_date} />
                {gstResult.gst_data.business_activities?.length > 0 && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Activities</div>
                    <div className="flex flex-wrap gap-1">
                      {gstResult.gst_data.business_activities.map((a, i) => (
                        <span key={i} className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full">{a}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>

          {savedUser && (
            <Card title="👤 Summary">
              <div className="space-y-2 text-sm">
                <InfoRow label="Company" value={savedUser.company_name} />
                <InfoRow label="GSTIN" value={savedUser.gstin} />
                <InfoRow label="Experience" value={`${savedUser.experience_years}yr`} />
                <InfoRow label="Turnover" value={`₹${savedUser.annual_turnover_crore}Cr`} />
              </div>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}

function Card({ title, children }) {
  return <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5"><h2 className="text-sm font-semibold text-gray-300 mb-4">{title}</h2>{children}</div>;
}
function InputField({ label, value, onChange, type = 'text', placeholder, required, className = '' }) {
  return (
    <div className={className}>
      <label className="block text-xs font-medium text-gray-400 mb-1.5">{label}</label>
      <input type={type} required={required} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors" />
    </div>
  );
}
function InfoRow({ label, value }) {
  return <div><div className="text-xs text-gray-500">{label}</div><div className="text-gray-200 font-medium break-words">{value}</div></div>;
}
