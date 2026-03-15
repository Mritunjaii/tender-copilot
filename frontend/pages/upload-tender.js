import { useState, useRef } from 'react';
import Layout from '../components/Layout';
import API from '../services/api';

const SECTORS = [
  'IT Services', 'Construction', 'Healthcare', 'Renewable Energy', 'Telecom',
  'Education', 'Environmental', 'Manufacturing', 'Consulting', 'Agriculture',
  'Defence', 'Logistics', 'General',
];

export default function UploadTenderPage() {
  const fileRef = useRef(null);

  const [file, setFile]       = useState(null);
  const [form, setForm]       = useState({
    title: '', organization: '', sector: 'General',
    city: '', state: '', deadline: '',
    estimated_value: '', estimated_value_display: '',
    source: 'Upload', eligibility: '',
  });
  const [stage, setStage]     = useState('idle'); // idle | uploading | processing | done | error
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState('');
  const [dragOver, setDragOver] = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleFile = (f) => {
    if (!f) return;
    if (f.type !== 'application/pdf') { setError('Only PDF files are accepted.'); return; }
    if (f.size > 20 * 1024 * 1024)   { setError('File must be under 20 MB.'); return; }
    setError('');
    setFile(f);
    // Auto-fill title from filename if empty
    if (!form.title) set('title', f.name.replace(/\.pdf$/i, '').replace(/[_-]/g, ' '));
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { setError('Please select a PDF file.'); return; }

    setStage('uploading');
    setError('');
    setResult(null);

    const fd = new FormData();
    fd.append('file',         file);
    fd.append('title',        form.title        || file.name.replace(/\.pdf$/i, ''));
    fd.append('organization', form.organization || 'Unknown');
    fd.append('sector',       form.sector);
    fd.append('source',       form.source);
    if (form.city)                   fd.append('city',                    form.city);
    if (form.state)                  fd.append('state',                   form.state);
    if (form.deadline)               fd.append('deadline',                form.deadline);
    if (form.estimated_value)        fd.append('estimated_value',         form.estimated_value);
    if (form.estimated_value_display) fd.append('estimated_value_display', form.estimated_value_display);
    if (form.eligibility)            fd.append('eligibility',             form.eligibility);

    try {
      setStage('uploading');
      const res = await API.post('/tenders/upload-pdf', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });

      setResult(res.data.data);
      setStage('processing'); // OCR is running in background on the backend

      // Poll every 5s for OCR completion (up to 2 min)
      if (res.data.data?.tender_id) {
        pollForOCR(res.data.data.tender_id);
      }
    } catch (err) {
      setStage('error');
      setError(err.response?.data?.message || err.message);
    }
  };

  const pollForOCR = async (tenderId, attempts = 0) => {
    if (attempts > 24) { setStage('done'); return; } // give up after 2 min
    try {
      const res = await API.get(`/tenders/${tenderId}`);
      const t   = res.data.data;
      if (t.ai_processed || t.ocr_processed) {
        setResult((prev) => ({ ...prev, tender: t, ocrDone: true }));
        setStage('done');
      } else {
        setTimeout(() => pollForOCR(tenderId, attempts + 1), 5000);
      }
    } catch (_) {
      setTimeout(() => pollForOCR(tenderId, attempts + 1), 5000);
    }
  };

  const reset = () => {
    setFile(null); setStage('idle'); setResult(null); setError('');
    setForm({ title: '', organization: '', sector: 'General', city: '', state: '', deadline: '', estimated_value: '', estimated_value_display: '', source: 'Upload', eligibility: '' });
  };

  return (
    <Layout title="Upload Tender PDF">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-1">Upload Tender PDF</h1>
        <p className="text-gray-400">Upload a tender document → stored in Cloudinary → AI OCR extracts requirements automatically.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Left: Form */}
        <div className="xl:col-span-3 space-y-5">
          {/* Drop zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
              dragOver ? 'border-blue-500 bg-blue-500/10'
              : file    ? 'border-emerald-500/50 bg-emerald-500/5'
              : 'border-gray-700 bg-gray-900 hover:border-blue-500/50 hover:bg-blue-500/5'
            }`}
          >
            <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
            {file ? (
              <>
                <div className="text-4xl mb-3">📄</div>
                <div className="text-base font-semibold text-emerald-400">{file.name}</div>
                <div className="text-xs text-gray-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB • PDF</div>
                <button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="mt-3 text-xs text-red-400 hover:text-red-300 transition-colors">✕ Remove</button>
              </>
            ) : (
              <>
                <div className="text-5xl mb-4">☁️</div>
                <div className="text-base font-semibold text-gray-300">Drop your tender PDF here</div>
                <div className="text-sm text-gray-500 mt-1">or click to browse • Max 20 MB</div>
              </>
            )}
          </div>

          {/* Metadata form */}
          <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-300">📋 Tender Details (Optional — AI will fill from PDF)</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Tender Title" placeholder="Auto-filled from PDF filename" value={form.title} onChange={(v) => set('title', v)} />
              <Field label="Organization" placeholder="Ministry of Finance" value={form.organization} onChange={(v) => set('organization', v)} />

              <div>
                <label className="text-xs font-medium text-gray-400 block mb-1.5">Sector</label>
                <select value={form.sector} onChange={(e) => set('sector', e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500">
                  {SECTORS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>

              <Field label="Deadline" type="date" value={form.deadline} onChange={(v) => set('deadline', v)} />
              <Field label="Estimated Value (₹)" type="number" placeholder="5000000" value={form.estimated_value} onChange={(v) => set('estimated_value', v)} />
              <Field label="Value Display" placeholder="₹50 Lakh" value={form.estimated_value_display} onChange={(v) => set('estimated_value_display', v)} />
              <Field label="City" placeholder="New Delhi" value={form.city} onChange={(v) => set('city', v)} />
              <Field label="State" placeholder="Delhi" value={form.state} onChange={(v) => set('state', v)} />
            </div>

            <Field label="Eligibility (comma-separated)" placeholder="GST Registration, 3 years experience, ISO 9001" value={form.eligibility} onChange={(v) => set('eligibility', v)} />

            {error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl">{error}</div>}

            {stage === 'idle' && (
              <button type="submit" disabled={!file} className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm shadow-xl shadow-blue-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                📤 Upload PDF & Trigger AI Analysis
              </button>
            )}
          </form>
        </div>

        {/* Right: Status + Result */}
        <div className="xl:col-span-2 space-y-4">
          {/* Pipeline status */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-gray-300 mb-4">⚡ Pipeline Status</h2>
            <div className="space-y-3">
              <Step icon="📄" label="PDF Selected"      done={!!file}                                   active={!file && stage === 'idle'} />
              <Step icon="☁️"  label="Upload to Cloudinary" done={stage === 'processing' || stage === 'done'} active={stage === 'uploading'} />
              <Step icon="🤖" label="AI OCR Processing" done={stage === 'done'}                         active={stage === 'processing'} />
              <Step icon="💾" label="Stored in Database" done={stage === 'done'}                        active={false} />
            </div>
          </div>

          {/* Result card */}
          {result && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <div className={`px-5 py-3 border-b border-gray-800 ${stage === 'done' ? 'bg-emerald-500/10' : 'bg-blue-500/10'}`}>
                <div className="text-sm font-semibold text-white">
                  {stage === 'done' ? '✅ Processing Complete' : '⏳ OCR Running in Background…'}
                </div>
              </div>
              <div className="p-5 space-y-3 text-sm">
                <InfoRow label="Tender ID"     value={result.tender_id} mono />
                <InfoRow label="Cloudinary URL" value={result.document_url} link />
                <InfoRow label="File Size"     value={`${result.file_size_kb} KB`} />

                {stage === 'processing' && (
                  <div className="flex items-center gap-2 text-xs text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded-xl px-3 py-2.5">
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    AI is reading the PDF and extracting requirements…
                  </div>
                )}

                {stage === 'done' && result.tender?.ai_summary_html && (
                  <div>
                    <div className="text-xs text-gray-500 mb-2">🤖 AI Summary Preview</div>
                    <div className="text-xs bg-gray-800 rounded-xl p-3 prose prose-invert max-w-none overflow-auto max-h-48"
                      dangerouslySetInnerHTML={{ __html: result.tender.ai_summary_html }}
                    />
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  {result.tender_id && (
                    <a href={`/tenders/${result.tender_id}`} target="_blank" rel="noreferrer" className="flex-1 text-center text-xs py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-colors">
                      View Tender →
                    </a>
                  )}
                  <button onClick={reset} className="flex-1 text-xs py-2 rounded-xl bg-gray-800 border border-gray-700 text-gray-300 hover:text-white transition-colors">
                    Upload Another
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* How it works */}
          {stage === 'idle' && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-semibold text-gray-400">🔄 How It Works</h3>
              {[
                ['1', '📄', 'Select tender PDF (up to 20 MB)'],
                ['2', '☁️', 'PDF uploaded to Cloudinary storage'],
                ['3', '🤖', 'Cloudinary URL sent to n8n OCR webhook'],
                ['4', '📊', 'AI extracts requirements, eligibility, summary'],
                ['5', '💾', 'All data saved to database automatically'],
              ].map(([n, icon, text]) => (
                <div key={n} className="flex items-center gap-3 text-xs text-gray-400">
                  <span className="w-5 h-5 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center font-bold text-gray-500 text-xs flex-shrink-0">{n}</span>
                  <span className="text-base">{icon}</span>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function Step({ icon, label, done, active }) {
  return (
    <div className={`flex items-center gap-3 text-sm transition-all ${done ? 'text-emerald-400' : active ? 'text-blue-400' : 'text-gray-600'}`}>
      <span className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs flex-shrink-0 transition-all ${
        done   ? 'bg-emerald-500/20 border-emerald-500/40'
        : active ? 'bg-blue-500/20 border-blue-500/40'
        : 'bg-gray-800 border-gray-700'
      }`}>
        {done ? '✓' : active ? <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse inline-block" /> : <span className="text-gray-600">{icon}</span>}
      </span>
      <span className={`font-medium ${done ? '' : active ? '' : 'text-gray-600'}`}>{label}</span>
      {active && <svg className="animate-spin w-3.5 h-3.5 ml-auto" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>}
    </div>
  );
}

function Field({ label, type = 'text', placeholder, value, onChange }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-400 block mb-1.5">{label}</label>
      <input type={type} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors" />
    </div>
  );
}

function InfoRow({ label, value, mono, link }) {
  return (
    <div>
      <div className="text-xs text-gray-500 mb-0.5">{label}</div>
      {link
        ? <a href={value} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline break-all">{value}</a>
        : <div className={`text-xs text-gray-300 break-all ${mono ? 'font-mono' : ''}`}>{value}</div>
      }
    </div>
  );
}
