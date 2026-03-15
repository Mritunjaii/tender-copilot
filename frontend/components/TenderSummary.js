export default function TenderSummary({ tender }) {
  if (!tender) return null;

  const req = tender.parsed_requirements || {};

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-gray-800 px-6 py-4">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-medium text-blue-400 bg-blue-400/10 px-2 py-0.5 rounded-full border border-blue-400/20">
            {tender.sector}
          </span>
          <span className="text-xs text-gray-500">{tender.source}</span>
        </div>
        <h2 className="text-lg font-bold text-white leading-snug">{tender.title}</h2>
        <p className="text-sm text-gray-400 mt-1">{tender.organization}</p>
      </div>

      {/* Details Grid */}
      <div className="p-6 grid grid-cols-2 gap-4">
        <InfoBox icon="📍" label="Location" value={[tender.location?.city, tender.location?.state].filter(Boolean).join(', ') || 'India'} />
        <InfoBox icon="💰" label="Estimated Value" value={tender.estimated_value_display || (tender.estimated_value ? `₹${(tender.estimated_value / 100000).toFixed(1)}L` : 'Not Disclosed')} />
        <InfoBox
          icon="🗓️"
          label="Submission Deadline"
          value={tender.deadline ? new Date(tender.deadline).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A'}
        />
        <InfoBox icon="🔗" label="Source" value={tender.source || 'Manual'} />
      </div>

      {/* Requirements */}
      {(req.experience_required || req.min_turnover || req.certifications_required?.length > 0) && (
        <div className="px-6 pb-6 border-t border-gray-800 pt-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">📋 Key Requirements</h3>
          <div className="space-y-2">
            {req.experience_required > 0 && (
              <RequirementRow label="Min. Experience" value={`${req.experience_required} years`} icon="🏆" />
            )}
            {req.min_turnover > 0 && (
              <RequirementRow label="Min. Annual Turnover" value={`₹${req.min_turnover} Crore`} icon="📈" />
            )}
            {req.certifications_required?.length > 0 && (
              <RequirementRow label="Required Certifications" value={req.certifications_required.join(', ')} icon="🏅" />
            )}
            {req.mandatory_conditions?.length > 0 && (
              <RequirementRow label="Mandatory Conditions" value={req.mandatory_conditions.join(' • ')} icon="📌" />
            )}
          </div>
        </div>
      )}

      {/* Eligibility Criteria */}
      {tender.eligibility?.length > 0 && (
        <div className="px-6 pb-6 border-t border-gray-800 pt-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">✅ Eligibility Criteria</h3>
          <ul className="space-y-1.5">
            {tender.eligibility.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-400">
                <span className="mt-0.5 w-4 h-4 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xs text-blue-400 flex-shrink-0">
                  {i + 1}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function InfoBox({ icon, label, value }) {
  return (
    <div className="bg-gray-800/50 rounded-xl p-3 border border-gray-700/50">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-sm font-semibold text-white">
        {icon} {value}
      </div>
    </div>
  );
}

function RequirementRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 py-2 border-b border-gray-800 last:border-0">
      <span className="text-base">{icon}</span>
      <div className="flex-1">
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-sm font-medium text-gray-200">{value}</div>
      </div>
    </div>
  );
}
