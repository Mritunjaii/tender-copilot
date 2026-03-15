const axios = require('axios');

/**
 * Verify GST using the gstincheck.co.in API.
 *
 * Endpoint: GET http://sheet.gstincheck.co.in/check/{token}/{gstin}
 *
 * Response shape:
 * {
 *   flag: true,
 *   message: "GSTIN found.",
 *   data: {
 *     lgnm: "Company Legal Name",
 *     tradeNam: "Trade Name",
 *     sts: "Active",
 *     nba: ["Supplier of Services", ...],   // business activities
 *     rgdt: "01/07/2017",                   // registration date
 *     ctb: "Public Limited Company",        // company type
 *     pradr: { adr: "Full address string", addr: { stcd, dst, loc, pncd, ... } }
 *   }
 * }
 *
 * @param {string} gstin - GSTIN to verify
 * @returns {Object} GST verification result
 */
const verifyGST = async (gstin) => {
  try {
    const sanitizedGSTIN = gstin.trim().toUpperCase();

    // Basic GSTIN format validation (15 alphanumeric characters)
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstinRegex.test(sanitizedGSTIN)) {
      return {
        success: false,
        verified: false,
        message: 'Invalid GSTIN format. Must be 15 characters.',
        data: null,
      };
    }

    const baseUrl = process.env.GST_CHECK_BASE_URL || 'http://sheet.gstincheck.co.in/check';
    const token = process.env.GST_TOKEN || '';

    if (!token) {
      console.warn('⚠️  GST_TOKEN is not set in .env — falling back to mock in development');
      throw new Error('GST_TOKEN not configured');
    }

    // Correct URL: /{base}/{token}/{gstin}
    const url = `${baseUrl}/${token}/${sanitizedGSTIN}`;

    const response = await axios.get(url, {
      timeout: 10000,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'TenderIntelligencePlatform/1.0',
      },
    });

    const { flag, message, data } = response.data;

    if (!flag || !data) {
      return {
        success: false,
        verified: false,
        message: message || 'GSTIN not found',
        data: null,
      };
    }

    // ── Map response fields ─────────────────────────────────────────
    const companyName = data.lgnm || data.tradeNam || null;
    const tradeName = data.tradeNam || null;
    const gstStatus = data.sts || 'Unknown';                    // "Active" / "Cancelled" etc.
    const businessActivities = Array.isArray(data.nba) ? data.nba : []; // nba = Nature of Business Activities
    const registrationDate = data.rgdt || null;
    const companyType = data.ctb || null;

    // Build a single address string; prefer the pre-built adr string from pradr
    const address = data.pradr?.adr
      || [
        data.pradr?.addr?.bno,
        data.pradr?.addr?.bnm,
        data.pradr?.addr?.st,
        data.pradr?.addr?.loc,
        data.pradr?.addr?.dst,
        data.pradr?.addr?.stcd,
        data.pradr?.addr?.pncd,
      ].filter(Boolean).join(', ')
      || '';

    return {
      success: true,
      verified: gstStatus.toLowerCase() === 'active',
      message: `GST Status: ${gstStatus}`,
      data: {
        company_name: companyName,
        trade_name: tradeName,
        gst_status: gstStatus,
        business_activities: businessActivities,
        address,
        registration_date: registrationDate,
        company_type: companyType,
        raw: data,
      },
    };

  } catch (error) {
    console.error('GST Verification Error:', error.message);

    // ── Development fallback mock ───────────────────────────────────
    if (process.env.NODE_ENV === 'development') {
      console.warn('⚠️  GST API unavailable — returning mock response (development mode)');
      return {
        success: true,
        verified: true,
        message: 'GST Verified (Mock — Development Mode)',
        data: {
          company_name: 'Sample Company Pvt Ltd',
          trade_name: 'Sample Co',
          gst_status: 'Active',
          business_activities: ['Office / Sale Office', 'Supplier of Services'],
          address: '123, Sample Street, Mumbai, Maharashtra, 400001',
          registration_date: '01/04/2018',
          company_type: 'Private Limited Company',
          raw: {},
        },
      };
    }

    return {
      success: false,
      verified: false,
      message: `GST verification failed: ${error.message}`,
      data: null,
    };
  }
};

module.exports = { verifyGST };
