import PublicLayout from '../components/PublicLayout';

const TECH_STACK = [
  {
    icon: '🔗',
    name: 'n8n Automation',
    desc: 'Workflow automation orchestrates OCR pipelines, webhook calls, and data transformation seamlessly.',
    color: 'from-orange-600/20 to-orange-700/5 border-orange-500/20',
  },
  {
    icon: '🤖',
    name: 'AI OCR Engine',
    desc: 'Optical Character Recognition extracts structured data from unstructured tender PDF documents.',
    color: 'from-blue-600/20 to-blue-700/5 border-blue-500/20',
  },
  {
    icon: '📄',
    name: 'Tender Parsing',
    desc: 'Automatically identifies experience requirements, certifications, turnover thresholds, and mandatory conditions.',
    color: 'from-indigo-600/20 to-indigo-700/5 border-indigo-500/20',
  },
  {
    icon: '⚡',
    name: 'Eligibility Scoring Engine',
    desc: '100-point proprietary algorithm evaluates every tender against your company profile in milliseconds.',
    color: 'from-purple-600/20 to-purple-700/5 border-purple-500/20',
  },
  {
    icon: '🔐',
    name: 'GST Verification',
    desc: 'Real-time GSTIN verification via the GST portal API validates company credentials automatically.',
    color: 'from-emerald-600/20 to-emerald-700/5 border-emerald-500/20',
  },
  {
    icon: '🎯',
    name: 'Smart Recommendations',
    desc: 'Machine-learning-style scoring ranks tenders by relevance, helping you focus on the best opportunities.',
    color: 'from-pink-600/20 to-pink-700/5 border-pink-500/20',
  },
];

const TEAM_VALUES = [
  { icon: '🚀', title: 'Speed', desc: 'Evaluate eligibility in seconds, not days of manual review.' },
  { icon: '🎯', title: 'Precision', desc: 'Accurate, criteria-based scoring with transparent reasoning.' },
  { icon: '🤝', title: 'Trust', desc: 'GST-verified profiles and government-grade data sources.' },
];

export default function AboutPage() {
  return (
    <PublicLayout title="About Us">
      {/* Hero */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 text-center border-b border-gray-800/50">
        <div className="max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-blue-600/10 border border-blue-500/20 rounded-full px-4 py-1.5 mb-6">
            <span className="text-xs font-medium text-blue-400">About Tender Intelligence</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6 leading-tight">
            Built to Help Indian Businesses{' '}
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Win More Tenders
            </span>
          </h1>
          <p className="text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto">
            Tender Intelligence Platform helps companies discover relevant government and private sector tenders,
            analyze documents instantly using AI, and evaluate their eligibility with a transparent scoring
            engine — removing hours of manual research from the process.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-gray-800/50">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-3">Our Mission</div>
            <h2 className="text-3xl font-bold text-white mb-5">Democratizing Tender Access for Every Business</h2>
            <div className="space-y-4 text-gray-400 text-sm leading-relaxed">
              <p>
                Every year, thousands of crores worth of tenders go uncontested simply because small and
                medium-sized enterprises don't have the resources to discover, analyze, and evaluate them efficiently.
              </p>
              <p>
                We built Tender Intelligence to change that — combining AI-powered document analysis,
                real-time GST verification, and a proven scoring algorithm to give every business
                the same competitive intelligence that was previously only available to large corporations.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {TEAM_VALUES.map((v) => (
              <div key={v.title} className="flex items-start gap-4 bg-gray-900 border border-gray-800 rounded-2xl p-5">
                <div className="text-2xl flex-shrink-0">{v.icon}</div>
                <div>
                  <div className="font-semibold text-white mb-1">{v.title}</div>
                  <div className="text-sm text-gray-400">{v.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="text-xs font-semibold text-indigo-400 uppercase tracking-widest mb-3">Technology Stack</div>
            <h2 className="text-3xl font-bold text-white">Powered by Cutting-Edge Technology</h2>
            <p className="text-gray-400 mt-3 max-w-lg mx-auto text-sm">
              We combine automation pipelines, AI, and proven APIs to deliver accurate tender intelligence at scale.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TECH_STACK.map((tech) => (
              <div
                key={tech.name}
                className={`bg-gradient-to-br ${tech.color} border rounded-2xl p-6 hover:scale-[1.02] transition-transform`}
              >
                <div className="text-3xl mb-4">{tech.icon}</div>
                <h3 className="text-base font-bold text-white mb-2">{tech.name}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{tech.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-gray-800/50 text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-gray-400 text-sm mb-6">
            Register your company today and start receiving personalized tender recommendations.
          </p>
          <div className="flex gap-4 justify-center">
            <a href="/register" className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-colors">
              Register Free
            </a>
            <a href="/tenders" className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-semibold rounded-xl text-sm transition-colors border border-gray-700">
              Browse Tenders
            </a>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
