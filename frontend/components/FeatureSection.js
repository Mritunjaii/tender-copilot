const HOW_IT_WORKS = [
  {
    step: '01',
    icon: '🔍',
    title: 'Discover Tenders',
    desc: 'Browse thousands of active government and private tenders filtered by sector, location, and deadline.',
    color: 'from-blue-600/20 to-blue-700/5 border-blue-500/20',
  },
  {
    step: '02',
    icon: '🤖',
    title: 'AI Document Analysis',
    desc: 'Our OCR pipeline automatically extracts requirements, eligibility criteria, and key terms from tender PDFs.',
    color: 'from-indigo-600/20 to-indigo-700/5 border-indigo-500/20',
  },
  {
    step: '03',
    icon: '📊',
    title: 'Eligibility Scoring',
    desc: 'A 100-point scoring algorithm evaluates your company profile against each tender\'s requirements instantly.',
    color: 'from-purple-600/20 to-purple-700/5 border-purple-500/20',
  },
  {
    step: '04',
    icon: '🏆',
    title: 'Smart Recommendations',
    desc: 'Get ranked tender recommendations personalized to your sector, experience, turnover, and certifications.',
    color: 'from-emerald-600/20 to-emerald-700/5 border-emerald-500/20',
  },
];

const FEATURES = [
  { icon: '📄', title: 'AI OCR Tender Parsing',             desc: 'Automatically extract structured data from any tender PDF using the n8n OCR pipeline.' },
  { icon: '⚡', title: 'Tender Eligibility Scoring',        desc: '100-point algorithm across sector, experience, turnover, certifications, and conditions.' },
  { icon: '🔐', title: 'Company GST Verification',          desc: 'Instant GSTIN verification fetching company details, status, and business activities.' },
  { icon: '🎯', title: 'Personalized Recommendations',      desc: 'Tenders scored and ranked specifically for your company profile and sector.' },
  { icon: '🌐', title: 'Multi-Source Tender Aggregation',   desc: 'GeM Portal, NIC, eProcure, Smart City, and more — all in one dashboard.' },
  { icon: '📈', title: 'Detailed Analysis Reports',         desc: 'Receive an HTML breakdown report with reason-by-reason scoring for each evaluation.' },
];

export default function FeatureSection() {
  return (
    <>
      {/* How it works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-gray-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-3">How It Works</div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">From Discovery to Decision in 4 Steps</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className={`relative bg-gradient-to-br ${item.color} border rounded-2xl p-6 hover:scale-[1.02] transition-transform`}
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <div className="text-xs font-bold text-gray-500 mb-2">Step {item.step}</div>
                <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-gray-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-3">Features</div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">Everything You Need to Win Tenders</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-500/5 transition-all"
              >
                <div className="text-3xl mb-4">{f.icon}</div>
                <h3 className="text-base font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-gray-800/50">
        <div className="max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-blue-600/20 to-indigo-600/10 border border-blue-500/20 rounded-3xl p-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Start discovering tenders today
            </h2>
            <p className="text-gray-400 mb-8 text-base">
              Register your company and get personalized tender recommendations powered by AI.
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <a
                href="/register"
                className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-colors shadow-xl shadow-blue-600/25 text-sm"
              >
                Register Free →
              </a>
              <a
                href="/tenders"
                className="px-8 py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-xl transition-colors text-sm"
              >
                Browse Tenders
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
