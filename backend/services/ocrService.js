const axios = require('axios');

/**
 * Sends a Cloudinary tender PDF URL to the n8n OCR webhook.
 *
 * Webhook: POST https://n8n.brahmaastra.ai/webhook/781884f1-7481-4e1e-86d3-c7939091cd4f
 * Body:    { "document_url": "<cloudinary_url>" }
 *
 * Response shape:
 * {
 *   "ot": "{
 *     \"description\": \"...\",
 *     \"eligibility_text\": \"...\",
 *     \"parsed_requirements\": {
 *       \"experience_required_years\": 3,
 *       \"min_turnover_crore\": 0,
 *       \"certifications_required\": [...],
 *       \"sector_requirement\": \"...\",
 *       \"mandatory_conditions\": [...],
 *       \"raw_text\": \"...\"
 *     },
 *     \"ai_summary_html\": \"<div>...</div>\"
 *   }"
 * }
 */
const processTenderOCR = async (documentUrl) => {
  if (!documentUrl) {
    return { success: false, message: 'No document URL provided', data: null };
  }

  const webhookUrl =
    process.env.OCR_WEBHOOK_URL ||
    'https://n8n.brahmaastra.ai/webhook/781884f1-7481-4e1e-86d3-c7939091cd4f';

  try {
    console.log(`🤖 Sending to OCR webhook: ${webhookUrl}`);
    console.log(`📄 Document URL: ${documentUrl}`);

    const response = await axios.post(
      webhookUrl,
      { document_url: documentUrl },
      {
        timeout: 120000, // 2 min — PDFs can be slow
        headers: {
          'Content-Type': 'application/json',
          'User-Agent':   'TenderIntelligencePlatform/1.0',
        },
      }
    );

    const raw = response.data;
    console.log('📥 Raw OCR webhook response received');

    // ── Safe JSON Unpacking & Deep Cleaning ──────────────────────────────────
    let parsed = {};
    
    // 1. Unwrap the Array if it's a list (e.g., [ { "ot": "..." } ])
    let payloadObject = (Array.isArray(raw) && raw.length > 0) ? raw[0] : raw;

    // 2. If it is still a string (due to n8n bad stringification), try to forcefully fix it
    if (typeof payloadObject === 'string') {
      let clean = payloadObject.trim();
      
      // Fix n8n malformed strings like:  "ot":"{"title..."}"
      clean = clean.replace(/"(ot|output)"\s*:\s*"{/g, '"$1": {');
      clean = clean.replace(/\}"\s*\}/g, '} }');
      clean = clean.replace(/\}"\s*\]/g, '} ]');

      try {
        payloadObject = JSON.parse(clean);
      } catch (e) {
        console.warn('⚠️ JSON Parse failed on raw string despite fixing:', e.message);
      }
    }

    // 3. Extract the inner string or object ("ot" or "output")
    const innerData = payloadObject?.output || payloadObject?.ot || payloadObject;

    // 4. If innerData is STILL a string, fix again and parse
    if (typeof innerData === 'string') {
      try {
        parsed = JSON.parse(innerData);
      } catch (e) {
        console.warn('⚠️ JSON Parse failed on inner target. Using raw format as HTML summary.');
        return {
          success: true,
          message: 'OCR completed (plain text/html)',
          data: buildEmptyRequirements(),
          ai_summary_html: String(innerData),
          description: '',
          eligibility_text: '',
          extracted_meta: {},
        };
      }
    } else {
      parsed = innerData || {};
    }

    // ── Extract fields from parsed ot (flat or nested) ───────────────────
    const req = parsed.parsed_requirements || parsed;

    const parsedRequirements = {
      experience_required:     req.experience_required_years  || req.experience_required || 0,
      min_turnover:            req.min_turnover_crore         || req.min_turnover        || 0,
      certifications_required: req.certifications_required    || parsed.certifications_required || [],
      sector:                  req.sector_requirement         || req.sector              || parsed.sector || '',
      mandatory_conditions:    req.mandatory_conditions       || parsed.mandatory_conditions || [],
      raw_text:                req.raw_text                   || parsed.raw_text || '',
    };

    console.log(`✅ OCR parsed.`);

    return {
      success:         true,
      message:         'OCR processing completed',
      data:            parsedRequirements,
      ai_summary_html: parsed.ai_summary_html || null,
      description:     parsed.description     || '',
      eligibility_text: parsed.eligibility_text || '',
      
      // New: Pass full extracted metadata so controller can update the Tender record
      extracted_meta: {
        title: parsed.title,
        organization: parsed.organization,
        sector: parsed.sector,
        city: parsed.city,
        state: parsed.state,
        country: parsed.country,
        estimated_value: parsed.estimated_value,
        estimated_value_display: parsed.estimated_value_display,
        deadline: parsed.deadline,
        eligibility: Array.isArray(parsed.eligibility) ? parsed.eligibility : [],
        tags: Array.isArray(parsed.tags) ? parsed.tags : []
      }
    };

  } catch (error) {
    console.error('❌ OCR Service Error:', error.message);

    // Dev fallback — avoid blocking development when webhook is not reachable
    if (process.env.NODE_ENV === 'development') {
      console.warn('⚠️  OCR webhook unreachable — using mock response for development');
      return {
        success: true,
        message: 'OCR processed (Mock — Development Mode)',
        data: {
          experience_required:     3,
          min_turnover:            2,
          certifications_required: ['GST Registration', 'ISO 9001'],
          sector:                  'Construction',
          mandatory_conditions:    ['Earnest money required', 'GST No. mandatory', 'Valid registration copy required'],
          raw_text:                'Mock raw text from tender document.',
        },
        ai_summary_html: `<div>
          <b>Organization:</b> Sample Org<br>
          <b>Project:</b> Sample road construction works.<br>
          <b>Estimated Value:</b> Approx. ₹6 Lakh.<br>
          <b>Key Requirements:</b>
          <ul>
            <li>3 years experience in similar works.</li>
            <li>GST Registration mandatory.</li>
            <li>Earnest money required.</li>
          </ul>
        </div>`,
        description:      'Mock description for development testing.',
        eligibility_text: 'Approved and eligible contractors with valid GST and 3 years experience.',
      };
    }

    return {
      success: false,
      message: `OCR processing failed: ${error.message}`,
      data:    null,
    };
  }
};

const buildEmptyRequirements = () => ({
  experience_required: 0, min_turnover: 0,
  certifications_required: [], sector: '',
  mandatory_conditions: [], raw_text: '',
});

module.exports = { processTenderOCR };
