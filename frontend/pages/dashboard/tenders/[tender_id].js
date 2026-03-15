import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../../components/Layout';
import AiSummaryPanel from '../../../components/AiSummaryPanel';
import EligibilityScore from '../../../components/EligibilityScore';
import { getTenderById, evaluateTender, checkTenderFit } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';

function formatValue(val, display) {
  if (display) return display;
  if (!val) return 'Not disclosed';
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
  return `₹${val.toLocaleString('en-IN')}`;
}

export default function DashboardTenderDetailPage() {
  const router = useRouter();
  const { tender_id } = router.query;
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [tender, setTender] = useState(null);
  const [evalResult, setEvalResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState('');

  // n8n Webhook 2 states
  const [fitLoading, setFitLoading] = useState(false);
  const [fitResult, setFitResult] = useState(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.push('/login');
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!tender_id || !isAuthenticated) return;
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
  }, [tender_id, isAuthenticated]);

  useEffect(() => {
    if (!tender || !isAuthenticated) return;
    (async () => {
      setFitLoading(true);
      try {
        const res = await checkTenderFit(tender._id);
        setFitResult(res.data.fitResult);
      } catch (err) {
        console.error('Failed to fetch n8n fit suggestion:', err);
      } finally {
        setFitLoading(false);
      }
    })();
  }, [tender, isAuthenticated]);

  const handleEvaluate = async () => {
    if (!user || !tender) return;
    setEvaluating(true);
    setError('');
    try {
      const res = await evaluateTender({ user, tender });
      setEvalResult(res.data);
    } catch (err) {
      setError('Evaluation failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setEvaluating(false);
    }
  };

  if (authLoading || !isAuthenticated) return null;
  if (loading) return <Layout><div className="animate-pulse space-y-4 p-4"><div className="h-40 bg-gray-800 rounded-2xl" /><div className="h-40 bg-gray-800 rounded-2xl" /></div></Layout>;
  if (error && !tender) return <Layout><div className="text-center py-32 text-gray-400">{error}</div></Layout>;

  const req = tender?.parsed_requirements || {};
  const days = tender?.deadline ? Math.ceil((new Date(tender.deadline) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <Layout title={tender?.title}>
      {/* Back */}
      <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-white mb-6 flex items-center gap-2 transition-colors">
        ← Back to Dashboard
      </button>

      {/* Top: Title + meta */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/10 border-b border-gray-800 px-6 py-5">
          <div className="flex flex-wrap gap-2 mb-2">
            <span className="text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-full">{tender.sector}</span>
            <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">{tender.status}</span>
          </div>
          <h1 className="text-xl font-bold text-white mb-1">{tender.title}</h1>
          <p className="text-sm text-gray-400">🏛️ {tender.organization}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-gray-800">
          {[
            { icon: '📍', label: 'Location', value: [tender.location?.city, tender.location?.state].filter(Boolean).join(', ') || 'India' },
            { icon: '💰', label: 'Est. Value', value: formatValue(tender.estimated_value, tender.estimated_value_display), blue: true },
            { icon: '🗓️', label: 'Deadline', value: tender.deadline ? new Date(tender.deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A', sub: days !== null ? (days > 0 ? `${days}d left` : 'Expired') : '' },
            { icon: '📂', label: 'Source', value: tender.source || 'GeM Portal' },
          ].map((c) => (
            <div key={c.label} className="bg-gray-900 p-4">
              <div className="text-xs text-gray-500 mb-1">{c.label}</div>
              <div className={`text-sm font-semibold ${c.blue ? 'text-blue-400' : 'text-white'}`}>{c.icon} {c.value}</div>
              {c.sub && <div className="text-xs text-gray-500 mt-0.5">{c.sub}</div>}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Eligibility */}
        {tender.eligibility?.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-gray-300 mb-4">✅ Eligibility Requirements</h2>
            <ul className="space-y-2">
              {tender.eligibility.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-gray-300">
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-blue-600/20 border border-blue-500/20 flex items-center justify-center text-xs text-blue-400 flex-shrink-0">{i + 1}</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Requirements */}
        {(req.experience_required > 0 || req.min_turnover > 0) && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-gray-300 mb-4">📋 Parsed Requirements</h2>
            <div className="space-y-3">
              {req.experience_required > 0 && <Req icon="🏆" label="Min. Experience" value={`${req.experience_required} years`} />}
              {req.min_turnover > 0 && <Req icon="📈" label="Min. Turnover" value={`₹${req.min_turnover} Crore`} />}
              {req.certifications_required?.length > 0 && <Req icon="🏅" label="Certifications" value={req.certifications_required.join(', ')} />}
              {req.mandatory_conditions?.length > 0 && <Req icon="📌" label="Mandatory" value={req.mandatory_conditions.join(' • ')} />}
            </div>
          </div>
        )}
      </div>

      {/* Document */}
      {tender.document_url && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 mb-6 flex items-center justify-between">
          <div>
            <div className="text-sm font-semibold text-white">📎 Tender Document</div>
            <div className="text-xs text-gray-500">Official tender notice / RFP</div>
          </div>
          <a href={tender.document_url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl">Download PDF →</a>
        </div>
      )}

      {/* AI Summary (from Webhook 1) */}
      <div className="mb-6">
        <AiSummaryPanel html={tender.ai_summary_html} loading={false} />
      </div>

      {/* User Fit Suggestion (from Webhook 2) */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-gray-300 mb-3">🎯 AI Fit Suggestion (n8n Webhook)</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          {fitLoading ? (
            <div className="flex items-center gap-3 text-sm text-blue-400">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
              Calling n8n OCR pipeline to check if this tender fits you…
            </div>
          ) : fitResult?.fit_html ? (
            <div className="prose prose-invert max-w-none text-sm" dangerouslySetInnerHTML={{ __html: fitResult.fit_html }} />
          ) : fitResult?.recommendation ? (
            <div className="space-y-2">
              <div className="text-lg font-bold text-white">{fitResult.recommendation}</div>
              <p className="text-sm text-gray-400">{fitResult.summary}</p>
            </div>
          ) : (
            <div className="text-sm text-gray-500 italic">No personalized fit suggestion generated (is the webhook offline?). You can still run local deep evaluation below.</div>
          )}
        </div>
      </div>

      {/* Evaluate CTA or Result */}
      {!evalResult ? (
        <>
          {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-4">{error}</div>}
          <button
            onClick={handleEvaluate}
            disabled={evaluating}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-base shadow-2xl shadow-blue-600/25 transition-all disabled:opacity-60"
          >
            {evaluating ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Running GST Verify → OCR → Scoring…
              </span>
            ) : '⚡ Evaluate My Eligibility for This Tender'}
          </button>
        </>
      ) : (
        <div className="space-y-6">
          {/* Result banner */}
          <div className={`rounded-2xl p-5 border ${evalResult.recommendation === 'Highly Eligible' ? 'bg-emerald-500/10 border-emerald-500/20' : evalResult.recommendation === 'Partially Eligible' ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
            <div className="flex items-center gap-3">
              <span className="text-3xl">{evalResult.recommendation === 'Highly Eligible' ? '🏆' : evalResult.recommendation === 'Partially Eligible' ? '⚠️' : '❌'}</span>
              <div>
                <div className="font-bold text-white text-lg">{evalResult.recommendation}</div>
                <div className="text-xs text-gray-400">Score: {evalResult.score}/100</div>
              </div>
            </div>
          </div>
          <EligibilityScore result={evalResult} />
          {evalResult.analysis_html && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">📋 Full Analysis Report</h3>
              <div dangerouslySetInnerHTML={{ __html: evalResult.analysis_html }} />
            </div>
          )}
          <button onClick={() => setEvalResult(null)} className="w-full py-3 rounded-xl bg-gray-800 border border-gray-700 text-white text-sm font-semibold hover:bg-gray-700 transition-colors">
            ↺ Re-evaluate
          </button>
        </div>
      )}
    </Layout>
  );
}

function Req({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2 border-b border-gray-800 last:border-0">
      <span className="text-base flex-shrink-0 mt-0.5">{icon}</span>
      <div><div className="text-xs text-gray-500">{label}</div><div className="text-sm font-medium text-gray-200">{value}</div></div>
    </div>
  );
}
