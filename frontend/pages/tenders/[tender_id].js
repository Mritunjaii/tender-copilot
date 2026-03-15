import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import PublicLayout from '../../components/PublicLayout';
import AiSummaryPanel from '../../components/AiSummaryPanel';
import { getTenderById } from '../../services/api';

function formatValue(val, display) {
  if (display) return display;
  if (!val) return 'Not disclosed';
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
  if (val >= 100000)   return `₹${(val / 100000).toFixed(1)} L`;
  return `₹${val.toLocaleString('en-IN')}`;
}

export default function PublicTenderDetailPage() {
  const router = useRouter();
  const { tender_id } = router.query;
  const [tender, setTender] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');

  useEffect(() => {
    if (!tender_id) return;
    (async () => {
      setLoading(true);
      try {
        const res = await getTenderById(tender_id);
        setTender(res.data.data);
      } catch (err) {
        setError('Tender not found');
      } finally {
        setLoading(false);
      }
    })();
  }, [tender_id]);

  if (loading) return <PublicLayout><LoadingSkeleton /></PublicLayout>;
  if (error || !tender) return <PublicLayout><div className="text-center py-32 text-gray-400">{error || 'Tender not found'}</div></PublicLayout>;

  const days = Math.ceil((new Date(tender.deadline) - new Date()) / (1000 * 60 * 60 * 24));
  const req  = tender.parsed_requirements || {};

  return (
    <PublicLayout title={tender.title}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Back */}
        <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-white mb-6 flex items-center gap-2 transition-colors">
          ← Back to Tenders
        </button>

        {/* Top Section */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/10 border-b border-gray-800 px-8 py-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full">
                {tender.sector}
              </span>
              <span className="text-xs bg-gray-700 text-gray-300 px-3 py-1 rounded-full border border-gray-600">
                {tender.source || 'Manual'}
              </span>
              <span className={`text-xs font-medium px-3 py-1 rounded-full border ${
                tender.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-gray-700 text-gray-400 border-gray-600'
              }`}>
                {tender.status}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 leading-tight">{tender.title}</h1>
            <p className="text-gray-400">🏛️ {tender.organization}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-gray-800">
            <InfoCell icon="📍" label="Location" value={[tender.location?.city, tender.location?.state].filter(Boolean).join(', ') || 'India'} />
            <InfoCell icon="💰" label="Est. Value" value={formatValue(tender.estimated_value, tender.estimated_value_display)} highlight />
            <InfoCell
              icon="🗓️"
              label="Deadline"
              value={tender.deadline ? new Date(tender.deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A'}
              sub={days > 0 ? `${days} days left` : 'Expired'}
              subColor={days <= 7 ? 'text-red-400' : days <= 15 ? 'text-yellow-400' : 'text-emerald-400'}
            />
            <InfoCell icon="📂" label="Source" value={tender.source || 'GeM Portal'} />
          </div>
        </div>

        {/* Middle: Eligibility + Requirements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Eligibility criteria */}
          {tender.eligibility?.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-gray-300 mb-4">✅ Eligibility Requirements</h2>
              <ul className="space-y-2">
                {tender.eligibility.map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-gray-300">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-blue-600/20 border border-blue-500/20 flex items-center justify-center text-xs text-blue-400 flex-shrink-0">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Parsed requirements */}
          {(req.experience_required > 0 || req.min_turnover > 0 || req.certifications_required?.length > 0) && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-gray-300 mb-4">📋 Key Requirements</h2>
              <div className="space-y-3">
                {req.experience_required > 0 && (
                  <Req icon="🏆" label="Min. Experience" value={`${req.experience_required} years`} />
                )}
                {req.min_turnover > 0 && (
                  <Req icon="📈" label="Min. Annual Turnover" value={`₹${req.min_turnover} Crore`} />
                )}
                {req.certifications_required?.length > 0 && (
                  <Req icon="🏅" label="Required Certifications" value={req.certifications_required.join(', ')} />
                )}
                {req.mandatory_conditions?.length > 0 && (
                  <Req icon="📌" label="Mandatory Conditions" value={req.mandatory_conditions.join(' • ')} />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Document link */}
        {tender.document_url && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-6 flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-white mb-0.5">📎 Tender Document</div>
              <div className="text-xs text-gray-500">Official tender notice / RFP document</div>
            </div>
            <a
              href={tender.document_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              Download PDF →
            </a>
          </div>
        )}

        {/* Bottom: AI Summary */}
        <AiSummaryPanel html={tender.ai_summary_html} loading={false} />

        {/* Evaluate CTA */}
        <div className="mt-6 text-center">
          <a
            href="/register"
            className="inline-block px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl text-base shadow-2xl shadow-blue-600/25 transition-all"
          >
            ⚡ Register to Evaluate Your Eligibility
          </a>
        </div>
      </div>
    </PublicLayout>
  );
}

function InfoCell({ icon, label, value, highlight, sub, subColor }) {
  return (
    <div className="bg-gray-900 p-4">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className={`text-sm font-semibold ${highlight ? 'text-blue-400' : 'text-white'}`}>
        {icon} {value}
      </div>
      {sub && <div className={`text-xs mt-0.5 ${subColor || 'text-gray-500'}`}>{sub}</div>}
    </div>
  );
}

function Req({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2 border-b border-gray-800 last:border-0">
      <span className="text-base flex-shrink-0 mt-0.5">{icon}</span>
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-sm font-medium text-gray-200">{value}</div>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-4 animate-pulse">
      <div className="h-6 w-24 bg-gray-800 rounded" />
      <div className="h-40 bg-gray-900 rounded-2xl" />
      <div className="grid grid-cols-2 gap-4"><div className="h-40 bg-gray-900 rounded-2xl" /><div className="h-40 bg-gray-900 rounded-2xl" /></div>
      <div className="h-24 bg-gray-900 rounded-2xl" />
    </div>
  );
}
