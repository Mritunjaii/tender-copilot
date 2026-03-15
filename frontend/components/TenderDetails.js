import Link from 'next/link';

function formatValue(val, display) {
  if (display) return display;
  if (!val) return 'Not disclosed';
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
  return `₹${val.toLocaleString('en-IN')}`;
}

function daysLeft(deadline) {
  if (!deadline) return null;
  return Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
}

const REC_CONFIG = {
  'Highly Eligible': { badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', bar: 'bg-emerald-500' },
  'Partially Eligible': { badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', bar: 'bg-yellow-500' },
  'Not Eligible': { badge: 'bg-red-500/10 text-red-400 border-red-500/20', bar: 'bg-red-500' },
};

export default function TenderDetails({ tender, basePath = '/tenders', showScore = false }) {
  if (!tender) return null;

  const days = daysLeft(tender.deadline);
  const score = tender.match_score;
  const rec = tender.match_recommendation;
  const recCfg = rec ? REC_CONFIG[rec] : null;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden hover:border-blue-500/30 hover:shadow-xl hover:shadow-blue-500/5 transition-all group">
      {/* Match score bar (dashboard only) */}
      {showScore && score !== undefined && (
        <div className="h-1">
          <div
            className={`h-full transition-all ${recCfg?.bar || 'bg-blue-500'}`}
            style={{ width: `${score}%` }}
          />
        </div>
      )}

      <div className="p-5 space-y-4">
        {/* Top badges */}
        <div className="flex flex-wrap gap-2 items-start justify-between">
          <div className="flex flex-wrap gap-1.5">
            <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-0.5 rounded-full font-medium">
              {tender.sector}
            </span>
            <span className="text-xs bg-gray-800 text-gray-400 border border-gray-700 px-2.5 py-0.5 rounded-full">
              {tender.source || 'Manual'}
            </span>
          </div>
          {showScore && rec && (
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${recCfg?.badge}`}>
              {score}pts • {rec}
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="font-semibold text-white text-sm leading-snug group-hover:text-blue-400 transition-colors line-clamp-2">
          {tender.title}
        </h3>

        {/* Org */}
        <div className="text-xs text-gray-400 flex items-center gap-1.5">
          <span>🏛️</span> {tender.organization}
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <Stat icon="📍" label="Location" value={[tender.location?.city, tender.location?.state].filter(Boolean).join(', ') || 'India'} />
          <Stat icon="💰" label="Value" value={formatValue(tender.estimated_value, tender.estimated_value_display)} highlight />
          <Stat
            icon="🗓️"
            label="Deadline"
            value={tender.deadline ? new Date(tender.deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
            suffix={days !== null ? (days > 0 ? `${days}d left` : 'Expired') : ''}
            deadlineColor={days !== null ? (days <= 7 ? 'text-red-400' : days <= 15 ? 'text-yellow-400' : 'text-emerald-400') : ''}
          />
          <Stat icon="📂" label="Source" value={tender.source || 'GeM Portal'} />
        </div>

        {/* Eligibility snippet */}
        {tender.eligibility?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tender.eligibility.slice(0, 2).map((e, i) => (
              <span key={i} className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-lg border border-gray-700 truncate max-w-[200px]">
                {e}
              </span>
            ))}
            {tender.eligibility.length > 2 && (
              <span className="text-xs text-gray-600">+{tender.eligibility.length - 2} more</span>
            )}
          </div>
        )}

        {/* Action */}
        <Link
          href={`${basePath}/${tender._id}`}
          className="block w-full text-center text-sm font-semibold py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-colors shadow-lg shadow-blue-600/15"
        >
          View Details →
        </Link>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, highlight, suffix, deadlineColor }) {
  return (
    <div className="bg-gray-800/50 rounded-xl p-2.5 border border-gray-700/50">
      <div className="text-xs text-gray-500 mb-0.5">{label}</div>
      <div className={`text-xs font-semibold truncate ${highlight ? 'text-blue-400' : 'text-gray-200'} ${deadlineColor || ''}`}>
        {icon} {value}
        {suffix && <span className="ml-1 font-normal opacity-70">({suffix})</span>}
      </div>
    </div>
  );
}
