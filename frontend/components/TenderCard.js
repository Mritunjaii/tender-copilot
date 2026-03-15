import Link from 'next/link';

const STATUS_COLORS = {
  Active:    'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Closed:    'bg-red-500/10 text-red-400 border-red-500/20',
  Upcoming:  'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  Cancelled: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

function formatCurrency(val) {
  if (!val) return 'Not disclosed';
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`;
  if (val >= 100000)   return `₹${(val / 100000).toFixed(1)} L`;
  return `₹${val.toLocaleString('en-IN')}`;
}

function daysLeft(deadline) {
  if (!deadline) return null;
  const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
  return diff;
}

export default function TenderCard({ tender, onEvaluate }) {
  const days = daysLeft(tender.deadline);
  const statusClass = STATUS_COLORS[tender.status] || STATUS_COLORS.Active;
  const deadlineClass =
    days === null ? 'text-gray-400'
    : days <= 7   ? 'text-red-400'
    : days <= 15  ? 'text-yellow-400'
    : 'text-emerald-400';

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 group flex flex-col gap-4">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusClass}`}>
              {tender.status || 'Active'}
            </span>
            <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full border border-gray-700">
              {tender.sector}
            </span>
          </div>
          <h3 className="text-white font-semibold text-sm leading-snug group-hover:text-blue-400 transition-colors line-clamp-2">
            {tender.title}
          </h3>
        </div>
      </div>

      {/* Organization */}
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <span>🏛️</span>
        <span className="truncate">{tender.organization}</span>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-800/60 rounded-xl p-3">
          <div className="text-xs text-gray-500 mb-1">Location</div>
          <div className="text-sm font-medium text-gray-200 truncate">
            📍 {tender.location?.city || tender.location?.state || 'India'}
          </div>
        </div>
        <div className="bg-gray-800/60 rounded-xl p-3">
          <div className="text-xs text-gray-500 mb-1">Est. Value</div>
          <div className="text-sm font-semibold text-blue-400">
            {tender.estimated_value_display || formatCurrency(tender.estimated_value)}
          </div>
        </div>
        <div className="bg-gray-800/60 rounded-xl p-3 col-span-2">
          <div className="text-xs text-gray-500 mb-1">Deadline</div>
          <div className={`text-sm font-semibold ${deadlineClass}`}>
            🗓️ {tender.deadline ? new Date(tender.deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
            {days !== null && (
              <span className="ml-2 text-xs font-normal opacity-75">
                ({days > 0 ? `${days}d left` : 'Expired'})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Eligibility tags */}
      {tender.eligibility?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tender.eligibility.slice(0, 2).map((e, i) => (
            <span key={i} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-lg border border-gray-700">
              {e}
            </span>
          ))}
          {tender.eligibility.length > 2 && (
            <span className="text-xs text-gray-500 px-2 py-0.5">+{tender.eligibility.length - 2} more</span>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <Link
          href={`/tenders?id=${tender._id}`}
          className="flex-1 text-center text-xs font-medium px-3 py-2 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors border border-gray-700"
        >
          View Details
        </Link>
        <button
          onClick={() => onEvaluate && onEvaluate(tender)}
          className="flex-1 text-xs font-semibold px-3 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition-colors shadow-lg shadow-blue-600/20"
        >
          ⚡ Evaluate
        </button>
      </div>
    </div>
  );
}
