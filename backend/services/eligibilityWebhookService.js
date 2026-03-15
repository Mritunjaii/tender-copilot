const axios = require('axios');

/**
 * Webhook 2 — Eligibility Scoring
 *
 * Sends user profile + tender data to the n8n eligibility pipeline.
 * The webhook suggests whether the user fits the tender.
 *
 * Endpoint: POST https://n8n.brahmaastra.ai/webhook/ocr-pipeline
 * Payload:  { user: {...}, tender: {...} }
 *
 * Expected response shape (flexible — we handle multiple formats):
 * {
 *   "recommendation": "Highly Eligible" | "Partially Eligible" | "Not Eligible",
 *   "score": 85,
 *   "summary": "Your company meets the key requirements...",
 *   "reasons": ["...", "..."],
 *   "fit_html": "<div>...</div>"   // optional HTML summary
 * }
 */
const getEligibilitySuggestion = async (user, tender) => {
  const webhookUrl =
    process.env.ELIGIBILITY_WEBHOOK_URL ||
    'https://n8n.brahmaastra.ai/webhook/ocr-pipeline';

  try {
    console.log(`🎯 Sending to eligibility webhook: ${webhookUrl}`);

    const payload = {
      user: {
        company_name:          user.company_name,
        gstin:                 user.gstin,
        sector:                user.sector,
        experience_years:      user.experience_years,
        annual_turnover_crore: user.annual_turnover_crore,
        certifications:        user.certifications,
        location:              user.location,
        gst_verified:          user.gst_verified,
        company_type:          user.company_type,
      },
      tender: {
        title:        tender.title,
        organization: tender.organization,
        sector:       tender.sector,
        location:     tender.location,
        eligibility:  tender.eligibility,
        eligibility_text: tender.eligibility_text,
        parsed_requirements: tender.parsed_requirements,
        description:  tender.description,
        estimated_value: tender.estimated_value,
        deadline:     tender.deadline,
      },
    };

    const response = await axios.post(webhookUrl, payload, {
      timeout: 60000,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent':   'TenderIntelligencePlatform/1.0',
      },
    });

    const data = response.data;
    console.log('📥 Eligibility webhook response received');

    // Normalise various possible response shapes
    return {
      success:        true,
      recommendation: data.recommendation || data.result || data.verdict || null,
      score:          data.score          || data.match_score || null,
      summary:        data.summary        || data.message     || data.text || null,
      reasons:        Array.isArray(data.reasons) ? data.reasons : [],
      fit_html:       data.fit_html       || data.html        || data.ot  || null,
      raw:            data,
    };

  } catch (error) {
    console.error('❌ Eligibility webhook error:', error.message);

    // Non-blocking — fall back gracefully so local scoring still works
    return {
      success:        false,
      recommendation: null,
      score:          null,
      summary:        null,
      reasons:        [],
      fit_html:       null,
      error:          error.message,
    };
  }
};

module.exports = { getEligibilitySuggestion };
