/**
 * ============================================================
 * Tender Intelligence Platform — Eligibility Scoring Algorithm
 * ============================================================
 *
 * Scoring Criteria (Max 100 points):
 *  - Sector Match           → 40 pts
 *  - Experience Match       → 20 pts
 *  - Turnover Match         → 20 pts
 *  - Certification Match    → 10 pts
 *  - Mandatory Conditions   → 10 pts
 */

/**
 * Normalize a string for comparison (lowercase, trimmed).
 */
const normalize = (str) => (str || '').toLowerCase().trim();

/**
 * Check if two sector strings match (partial match allowed).
 */
const sectorMatches = (userSectors, tenderSector) => {
  if (!tenderSector || !userSectors || userSectors.length === 0) return false;
  const normalizedTender = normalize(tenderSector);
  return userSectors.some((s) => {
    const normalizedUser = normalize(s);
    return (
      normalizedUser === normalizedTender ||
      normalizedUser.includes(normalizedTender) ||
      normalizedTender.includes(normalizedUser)
    );
  });
};

/**
 * Check certification overlap.
 */
const certsMatch = (userCerts, requiredCerts) => {
  if (!requiredCerts || requiredCerts.length === 0) return true; // no requirement = full points
  if (!userCerts || userCerts.length === 0) return false;
  const normalizedUser = userCerts.map(normalize);
  const matched = requiredCerts.filter((rc) =>
    normalizedUser.some(
      (uc) => uc.includes(normalize(rc)) || normalize(rc).includes(uc)
    )
  );
  return matched.length >= requiredCerts.length;
};

/**
 * Main scoring function.
 * @param {Object} user - User profile
 * @param {Object} tender - Tender document
 * @returns {Object} Scoring result
 */
const calculateScore = (user, tender) => {
  const req = tender.parsed_requirements || {};
  const reasons = [];
  const breakdown = {
    sector_match: 0,
    experience_match: 0,
    turnover_match: 0,
    certification_match: 0,
    mandatory_conditions: 0,
  };

  // ────────────────────────────────────────────────
  // 1. Sector Match (40 pts)
  // ────────────────────────────────────────────────
  const tenderSector = req.sector || tender.sector || '';
  const userSectors = user.sector || [];

  if (sectorMatches(userSectors, tenderSector)) {
    breakdown.sector_match = 40;
    reasons.push(`✅ Sector match: Your sector (${userSectors.join(', ')}) aligns with tender sector (${tenderSector}).`);
  } else {
    breakdown.sector_match = 0;
    reasons.push(`❌ Sector mismatch: Tender requires "${tenderSector}" but company operates in "${userSectors.join(', ') || 'N/A'}".`);
  }

  // ────────────────────────────────────────────────
  // 2. Experience Match (20 pts)
  // ────────────────────────────────────────────────
  const requiredExperience = Number(req.experience_required) || 0;
  const userExperience = Number(user.experience_years) || 0;

  if (requiredExperience === 0) {
    breakdown.experience_match = 20;
    reasons.push('✅ No minimum experience required — full points awarded.');
  } else if (userExperience >= requiredExperience) {
    breakdown.experience_match = 20;
    reasons.push(`✅ Experience met: You have ${userExperience} years (required: ${requiredExperience} years).`);
  } else if (userExperience >= requiredExperience * 0.7) {
    breakdown.experience_match = 10; // partial credit
    reasons.push(`⚠️ Partial experience: You have ${userExperience} years (required: ${requiredExperience} years). Partial points awarded.`);
  } else {
    breakdown.experience_match = 0;
    reasons.push(`❌ Insufficient experience: You have ${userExperience} years but ${requiredExperience} years are required.`);
  }

  // ────────────────────────────────────────────────
  // 3. Turnover Match (20 pts)
  // ────────────────────────────────────────────────
  const requiredTurnover = Number(req.min_turnover) || 0;
  const userTurnover = Number(user.annual_turnover_crore) || 0;

  if (requiredTurnover === 0) {
    breakdown.turnover_match = 20;
    reasons.push('✅ No minimum turnover required — full points awarded.');
  } else if (userTurnover >= requiredTurnover) {
    breakdown.turnover_match = 20;
    reasons.push(`✅ Turnover met: ₹${userTurnover} Cr (required: ₹${requiredTurnover} Cr).`);
  } else if (userTurnover >= requiredTurnover * 0.75) {
    breakdown.turnover_match = 10;
    reasons.push(`⚠️ Turnover close but below requirement: ₹${userTurnover} Cr vs ₹${requiredTurnover} Cr required. Partial points.`);
  } else {
    breakdown.turnover_match = 0;
    reasons.push(`❌ Insufficient turnover: ₹${userTurnover} Cr vs ₹${requiredTurnover} Cr required.`);
  }

  // ────────────────────────────────────────────────
  // 4. Certification Match (10 pts)
  // ────────────────────────────────────────────────
  const requiredCerts = req.certifications_required || [];
  const userCerts = user.certifications || [];

  if (certsMatch(userCerts, requiredCerts)) {
    breakdown.certification_match = 10;
    if (requiredCerts.length === 0) {
      reasons.push('✅ No certifications required — full points awarded.');
    } else {
      reasons.push(`✅ Required certifications present: ${requiredCerts.join(', ')}.`);
    }
  } else {
    breakdown.certification_match = 0;
    const missing = requiredCerts.filter(
      (rc) => !userCerts.some((uc) => normalize(uc).includes(normalize(rc)))
    );
    reasons.push(`❌ Missing certifications: ${missing.join(', ')}.`);
  }

  // ────────────────────────────────────────────────
  // 5. Mandatory Conditions (10 pts)
  // ────────────────────────────────────────────────
  const mandatoryConditions = req.mandatory_conditions || [];

  if (mandatoryConditions.length === 0) {
    breakdown.mandatory_conditions = 10;
    reasons.push('✅ No mandatory conditions specified — full points awarded.');
  } else {
    // Check basic mandatory requirements (GST registration, PAN, etc.)
    const metConditions = [];
    const unmetConditions = [];

    mandatoryConditions.forEach((condition) => {
      const cond = normalize(condition);
      if (cond.includes('gst') || cond.includes('gstin')) {
        if (user.gst_verified) {
          metConditions.push(condition);
        } else {
          unmetConditions.push(condition);
        }
      } else {
        // Assume met by default if no specific check available
        metConditions.push(condition);
      }
    });

    if (unmetConditions.length === 0) {
      breakdown.mandatory_conditions = 10;
      reasons.push(`✅ All mandatory conditions satisfied: ${metConditions.join(', ')}.`);
    } else {
      breakdown.mandatory_conditions = 0;
      reasons.push(`❌ Unmet mandatory conditions: ${unmetConditions.join(', ')}.`);
    }
  }

  // ────────────────────────────────────────────────
  // Total Score & Recommendation
  // ────────────────────────────────────────────────
  const totalScore =
    breakdown.sector_match +
    breakdown.experience_match +
    breakdown.turnover_match +
    breakdown.certification_match +
    breakdown.mandatory_conditions;

  let recommendation;
  if (totalScore >= 70) {
    recommendation = 'Highly Eligible';
  } else if (totalScore >= 50) {
    recommendation = 'Partially Eligible';
  } else {
    recommendation = 'Not Eligible';
  }

  // ────────────────────────────────────────────────
  // Generate HTML Analysis Report
  // ────────────────────────────────────────────────
  const scoreColor =
    totalScore >= 70
      ? '#22c55e'
      : totalScore >= 50
      ? '#f59e0b'
      : '#ef4444';

  const badgeColor =
    totalScore >= 70
      ? 'background:#d1fae5;color:#065f46;'
      : totalScore >= 50
      ? 'background:#fef3c7;color:#92400e;'
      : 'background:#fee2e2;color:#991b1b;';

  const breakdownRows = [
    { label: 'Sector Match', score: breakdown.sector_match, max: 40 },
    { label: 'Experience Match', score: breakdown.experience_match, max: 20 },
    { label: 'Turnover Match', score: breakdown.turnover_match, max: 20 },
    { label: 'Certification Match', score: breakdown.certification_match, max: 10 },
    { label: 'Mandatory Conditions', score: breakdown.mandatory_conditions, max: 10 },
  ];

  const analysis_html = `
<div style="font-family:'Segoe UI',sans-serif;max-width:700px;margin:0 auto;color:#1e293b;">
  <!-- Header -->
  <div style="background:linear-gradient(135deg,#1e3a5f,#2563eb);padding:24px;border-radius:12px 12px 0 0;color:#fff;">
    <h2 style="margin:0 0 4px;font-size:20px;">📊 Eligibility Analysis Report</h2>
    <p style="margin:0;opacity:0.85;font-size:13px;">Tender Intelligence Platform</p>
  </div>

  <!-- Score Card -->
  <div style="background:#f8fafc;padding:24px;border:1px solid #e2e8f0;display:flex;align-items:center;gap:24px;flex-wrap:wrap;">
    <div style="text-align:center;">
      <div style="font-size:52px;font-weight:700;color:${scoreColor};line-height:1;">${totalScore}</div>
      <div style="font-size:12px;color:#64748b;margin-top:4px;">OUT OF 100</div>
    </div>
    <div>
      <span style="padding:6px 16px;border-radius:999px;font-weight:600;font-size:14px;${badgeColor}">${recommendation}</span>
      <div style="margin-top:12px;background:#e2e8f0;border-radius:999px;height:10px;width:280px;">
        <div style="background:${scoreColor};height:10px;border-radius:999px;width:${totalScore}%;transition:width 0.6s;"></div>
      </div>
      <div style="font-size:12px;color:#94a3b8;margin-top:4px;">${totalScore}% eligibility score</div>
    </div>
  </div>

  <!-- Breakdown Table -->
  <div style="padding:20px;background:#fff;border:1px solid #e2e8f0;border-top:none;">
    <h3 style="margin:0 0 12px;font-size:15px;color:#334155;">Score Breakdown</h3>
    <table style="width:100%;border-collapse:collapse;">
      <thead>
        <tr style="background:#f1f5f9;">
          <th style="text-align:left;padding:8px 12px;font-size:12px;color:#64748b;font-weight:600;border-radius:6px 0 0 6px;">Criteria</th>
          <th style="text-align:center;padding:8px 12px;font-size:12px;color:#64748b;font-weight:600;">Score</th>
          <th style="text-align:center;padding:8px 12px;font-size:12px;color:#64748b;font-weight:600;">Max</th>
          <th style="text-align:left;padding:8px 12px;font-size:12px;color:#64748b;font-weight:600;border-radius:0 6px 6px 0;">Progress</th>
        </tr>
      </thead>
      <tbody>
        ${breakdownRows
          .map(
            (row, i) => `
          <tr style="border-bottom:1px solid #f1f5f9;background:${i % 2 === 0 ? '#fff' : '#fafafa'}">
            <td style="padding:10px 12px;font-size:13px;font-weight:500;">${row.label}</td>
            <td style="padding:10px 12px;text-align:center;font-size:13px;font-weight:700;color:${row.score === row.max ? '#22c55e' : row.score > 0 ? '#f59e0b' : '#ef4444'};">${row.score}</td>
            <td style="padding:10px 12px;text-align:center;font-size:13px;color:#94a3b8;">${row.max}</td>
            <td style="padding:10px 12px;">
              <div style="background:#e2e8f0;border-radius:999px;height:6px;">
                <div style="background:${row.score === row.max ? '#22c55e' : row.score > 0 ? '#f59e0b' : '#ef4444'};height:6px;border-radius:999px;width:${(row.score / row.max) * 100}%;"></div>
              </div>
            </td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>
  </div>

  <!-- Reasons -->
  <div style="padding:20px;background:#fff;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 12px 12px;">
    <h3 style="margin:0 0 12px;font-size:15px;color:#334155;">Detailed Analysis</h3>
    <ul style="margin:0;padding-left:0;list-style:none;">
      ${reasons
        .map(
          (r) => `
        <li style="padding:8px 12px;margin-bottom:6px;background:#f8fafc;border-radius:8px;font-size:13px;border-left:3px solid ${r.startsWith('✅') ? '#22c55e' : r.startsWith('⚠️') ? '#f59e0b' : '#ef4444'};">
          ${r}
        </li>`
        )
        .join('')}
    </ul>
  </div>

  <div style="margin-top:12px;text-align:center;font-size:11px;color:#94a3b8;">
    Generated by Tender Intelligence Platform • ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
  </div>
</div>`;

  return {
    score: totalScore,
    recommendation,
    breakdown,
    reasons,
    analysis_html,
  };
};

module.exports = { calculateScore };
