import { useEffect, useRef } from 'react';

const ELIGIBILITY_CONFIG = {
  'Highly Eligible': {
    color: 'text-emerald-400',
    bg: 'bg-emerald-500',
    badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    track: 'bg-emerald-500',
    glow: 'shadow-emerald-500/30',
    icon: '✅',
  },
  'Partially Eligible': {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500',
    badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
    track: 'bg-yellow-500',
    glow: 'shadow-yellow-500/30',
    icon: '⚠️',
  },
  'Not Eligible': {
    color: 'text-red-400',
    bg: 'bg-red-500',
    badge: 'bg-red-500/10 text-red-400 border-red-500/30',
    track: 'bg-red-500',
    glow: 'shadow-red-500/30',
    icon: '❌',
  },
};

const BREAKDOWN_LABELS = {
  sector_match:          { label: 'Sector Match',          max: 40, icon: '🏭' },
  experience_match:      { label: 'Experience Match',      max: 20, icon: '🏆' },
  turnover_match:        { label: 'Turnover Match',        max: 20, icon: '📈' },
  certification_match:   { label: 'Certification Match',   max: 10, icon: '🏅' },
  mandatory_conditions:  { label: 'Mandatory Conditions',  max: 10, icon: '📌' },
};

export default function EligibilityScore({ result }) {
  if (!result) return null;

  const { score, recommendation, breakdown = {}, reasons = [] } = result;
  const config = ELIGIBILITY_CONFIG[recommendation] || ELIGIBILITY_CONFIG['Not Eligible'];

  return (
    <div className="space-y-6">
      {/* Score Hero Card */}
      <div className={`bg-gray-900 border border-gray-800 rounded-2xl p-6 flex items-center gap-6 shadow-xl ${config.glow}`}>
        {/* Circular score */}
        <div className="relative flex-shrink-0">
          <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="#1f2937" strokeWidth="10" />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke={score >= 70 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 42}`}
              strokeDashoffset={`${2 * Math.PI * 42 * (1 - score / 100)}`}
              transform="rotate(-90 50 50)"
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-bold ${config.color}`}>{score}</span>
            <span className="text-xs text-gray-500">/ 100</span>
          </div>
        </div>

        {/* Text */}
        <div className="flex-1">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-sm font-semibold mb-2 ${config.badge}`}>
            {config.icon} {recommendation}
          </div>
          <div className="text-gray-400 text-sm">
            Overall eligibility score based on sector, experience, turnover, certifications, and mandatory conditions.
          </div>

          {/* Linear progress bar */}
          <div className="mt-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Eligibility</span>
              <span>{score}%</span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${config.track}`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Score Breakdown */}
      {Object.keys(breakdown).length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-gray-300 mb-4">📊 Score Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(BREAKDOWN_LABELS).map(([key, meta]) => {
              const pts  = breakdown[key] ?? 0;
              const pct  = (pts / meta.max) * 100;
              const scoreConfig =
                pct === 100 ? ELIGIBILITY_CONFIG['Highly Eligible']
                : pct > 0   ? ELIGIBILITY_CONFIG['Partially Eligible']
                : ELIGIBILITY_CONFIG['Not Eligible'];

              return (
                <div key={key}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-300">
                      {meta.icon} {meta.label}
                    </span>
                    <span className={`text-sm font-bold ${scoreConfig.color}`}>
                      {pts} / {meta.max}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${scoreConfig.track}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Reasons / Analysis */}
      {reasons.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-gray-300 mb-4">🔍 Detailed Analysis</h3>
          <ul className="space-y-2">
            {reasons.map((reason, i) => {
              const isGood    = reason.startsWith('✅');
              const isWarning = reason.startsWith('⚠️');
              const borderColor =
                isGood    ? 'border-l-emerald-500'
                : isWarning ? 'border-l-yellow-500'
                : 'border-l-red-500';
              const bg =
                isGood    ? 'bg-emerald-500/5'
                : isWarning ? 'bg-yellow-500/5'
                : 'bg-red-500/5';

              return (
                <li key={i} className={`pl-4 pr-3 py-2.5 rounded-r-xl border-l-2 text-sm text-gray-300 ${borderColor} ${bg}`}>
                  {reason}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
