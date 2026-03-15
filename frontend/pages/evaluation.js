import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import TenderSummary from '../components/TenderSummary';
import EligibilityScore from '../components/EligibilityScore';
import { evaluateTender, getAllTenders } from '../services/api';

export default function EvaluationPage() {
  const [user, setUser]         = useState(null);
  const [tender, setTender]     = useState(null);
  const [tenders, setTenders]   = useState([]);
  const [result, setResult]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [step, setStep]         = useState(1); // 1=select tender, 2=results

  useEffect(() => {
    // Load user profile from localStorage
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('tip_user');
      if (storedUser) setUser(JSON.parse(storedUser));

      const storedTender = localStorage.getItem('tip_selected_tender');
      if (storedTender) setTender(JSON.parse(storedTender));
    }
    fetchTenders();
  }, []);

  const fetchTenders = async () => {
    try {
      const res = await getAllTenders({ status: 'Active', limit: 50 });
      setTenders(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEvaluate = async () => {
    if (!user)   { setError('Please set up your company profile first (go to Profile page).'); return; }
    if (!tender) { setError('Please select a tender to evaluate.'); return; }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await evaluateTender({ user, tender });
      setResult(res.data);
      setStep(2);
    } catch (err) {
      setError('Evaluation failed: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setStep(1);
  };

  const selectTender = (t) => {
    setTender(t);
    setResult(null);
    setStep(1);
    if (typeof window !== 'undefined') {
      localStorage.setItem('tip_selected_tender', JSON.stringify(t));
    }
  };

  return (
    <Layout title="Tender Evaluation">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">Tender Evaluation</h1>
        <p className="text-gray-400">
          Evaluate your eligibility for any tender using AI-powered analysis.
        </p>
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-3 mb-8">
        {['Select Tender', 'Review & Evaluate', 'Results'].map((label, i) => {
          const stepNum  = i + 1;
          const current  = step >= stepNum;
          const isResult = i === 2;
          return (
            <div key={label} className="flex items-center gap-3">
              <div className={`flex items-center gap-2 text-sm font-medium transition-colors ${current ? 'text-white' : 'text-gray-600'}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  step > stepNum   ? 'bg-emerald-600 text-white'
                  : step === stepNum ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-500'
                }`}>
                  {step > stepNum ? '✓' : stepNum}
                </div>
                <span className="hidden sm:block">{label}</span>
              </div>
              {i < 2 && <div className="w-12 h-px bg-gray-800" />}
            </div>
          );
        })}
      </div>

      {/* User Profile Banner */}
      {user ? (
        <div className="bg-blue-600/10 border border-blue-500/20 rounded-2xl px-5 py-4 mb-6 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white text-lg flex-shrink-0">
            {user.company_name?.[0] || 'C'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-white">{user.company_name}</div>
            <div className="text-xs text-gray-400 flex flex-wrap gap-3 mt-0.5">
              <span>GSTIN: {user.gstin}</span>
              <span>Experience: {user.experience_years}yr</span>
              <span>Turnover: ₹{user.annual_turnover_crore}Cr</span>
              {user.gst_verified && <span className="text-emerald-400">✅ GST Verified</span>}
            </div>
          </div>
          <a href="/" className="text-xs text-blue-400 hover:text-blue-300 transition-colors flex-shrink-0">Edit Profile</a>
        </div>
      ) : (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl px-5 py-4 mb-6 flex items-center gap-4">
          <span className="text-2xl">⚠️</span>
          <div>
            <div className="text-sm font-semibold text-yellow-300">No company profile found</div>
            <div className="text-xs text-gray-400">Please <a href="/" className="text-blue-400 underline">set up your profile</a> before evaluating tenders.</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Tender Selector */}
        <div className="xl:col-span-1">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 sticky top-6">
            <h2 className="text-sm font-semibold text-gray-300 mb-4">📄 Select Tender</h2>
            {tenders.length === 0 ? (
              <div className="text-sm text-gray-500 text-center py-6">
                No tenders available. Go to <a href="/tenders" className="text-blue-400 underline">Tenders</a> and load sample data.
              </div>
            ) : (
              <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1 scrollbar-thin">
                {tenders.map((t) => (
                  <button
                    key={t._id}
                    onClick={() => selectTender(t)}
                    className={`w-full text-left p-3 rounded-xl border text-sm transition-all ${
                      tender?._id === t._id
                        ? 'bg-blue-600/10 border-blue-500/40 text-white'
                        : 'bg-gray-800/40 border-gray-700 text-gray-300 hover:border-gray-500 hover:text-white'
                    }`}
                  >
                    <div className="font-medium line-clamp-2 leading-snug">{t.title}</div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-xs text-gray-500">{t.sector}</span>
                      <span className="text-xs text-blue-400">{t.estimated_value_display || ''}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Details + Result */}
        <div className="xl:col-span-2 space-y-6">
          {tender ? (
            <>
              <TenderSummary tender={tender} />

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">{error}</div>
              )}

              {!result && (
                <button
                  onClick={handleEvaluate}
                  disabled={loading || !user}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-base shadow-2xl shadow-blue-600/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-3">
                      <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Analyzing (GST Verify → OCR → Scoring)...
                    </span>
                  ) : (
                    '⚡ Run Eligibility Evaluation'
                  )}
                </button>
              )}

              {/* Results */}
              {result && (
                <div className="space-y-6">
                  {/* AI Summary Banner */}
                  <div className={`rounded-2xl p-5 border ${
                    result.recommendation === 'Highly Eligible'   ? 'bg-emerald-500/10 border-emerald-500/20'
                    : result.recommendation === 'Partially Eligible' ? 'bg-yellow-500/10 border-yellow-500/20'
                    : 'bg-red-500/10 border-red-500/20'
                  }`}>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">
                        {result.recommendation === 'Highly Eligible' ? '🏆'
                          : result.recommendation === 'Partially Eligible' ? '⚠️' : '❌'}
                      </span>
                      <div>
                        <div className="font-bold text-white">{result.recommendation}</div>
                        <div className="text-xs text-gray-400">
                          Score: {result.score}/100 •{' '}
                          {result.gst_verified ? '✅ GST Verified' : '⚠️ GST Unverified'} •{' '}
                          {result.ocr_processed ? '📄 OCR Processed' : '📄 OCR Manual'}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-300">
                      {result.recommendation === 'Highly Eligible'
                        ? 'Your company meets the primary requirements for this tender. We strongly recommend applying.'
                        : result.recommendation === 'Partially Eligible'
                        ? 'Your company meets some requirements. Review the gaps below and consider applying if you can address the shortfalls.'
                        : 'Your company does not currently meet key requirements for this tender. Review the analysis to understand areas to improve.'}
                    </p>
                  </div>

                  {/* Score component */}
                  <EligibilityScore result={result} />

                  {/* HTML Report */}
                  {result.analysis_html && (
                    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                      <div className="px-5 py-3 border-b border-gray-800">
                        <h3 className="text-sm font-semibold text-gray-300">📋 Full Analysis Report</h3>
                      </div>
                      <div className="p-5">
                        <div
                          className="text-sm"
                          dangerouslySetInnerHTML={{ __html: result.analysis_html }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={handleReset}
                      className="flex-1 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 text-white text-sm font-semibold transition-colors border border-gray-700"
                    >
                      ← New Evaluation
                    </button>
                    <a
                      href="/tenders"
                      className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors text-center"
                    >
                      Browse More Tenders
                    </a>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl flex flex-col items-center justify-center py-24 text-center">
              <div className="text-5xl mb-4">⚡</div>
              <div className="text-lg font-semibold text-gray-300 mb-2">Select a Tender</div>
              <p className="text-gray-500 text-sm max-w-xs">
                Choose a tender from the list on the left to view its details and evaluate your eligibility.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
