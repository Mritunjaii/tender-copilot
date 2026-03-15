const User = require('../models/User');
const Tender = require('../models/Tender');
const Match = require('../models/Match');
const { verifyGST } = require('../services/gstService');
const { processTenderOCR } = require('../services/ocrService');
const { runScoring } = require('../services/scoringService');

/**
 * @desc   Full tender evaluation: GST + OCR + Scoring
 * @route  POST /api/evaluate-tender
 */
const evaluateTender = async (req, res) => {
  try {
    const { user, tender } = req.body;

    if (!user || !tender) {
      return res.status(400).json({
        success: false,
        message: 'Both user profile and tender data are required',
      });
    }

    // ──────────────────────────────
    // Step 1: Resolve User
    // ──────────────────────────────
    let userDoc;

    if (user._id || user.id) {
      userDoc = await User.findById(user._id || user.id);
    } else if (user.gstin) {
      userDoc = await User.findOne({ gstin: user.gstin.toUpperCase() });
    }

    if (!userDoc) {
      // Use provided user object as-is (ad-hoc evaluation without DB)
      userDoc = user;
    }

    // ──────────────────────────────
    // Step 2: GST Verification
    // ──────────────────────────────
    let gstVerified = userDoc.gst_verified || false;
    let gstData = userDoc.gst_data || null;

    if (!gstVerified && (userDoc.gstin || user.gstin)) {
      const gstin = userDoc.gstin || user.gstin;
      const gstResult = await verifyGST(gstin);

      if (gstResult.success) {
        gstVerified = gstResult.verified;
        gstData = gstResult.data;

        // Update DB record if found
        if (userDoc._id) {
          await User.findByIdAndUpdate(userDoc._id, {
            gst_verified: gstResult.verified,
            gst_data: {
              status: gstResult.data?.gst_status,
              registration_date: gstResult.data?.registration_date,
              trade_name: gstResult.data?.trade_name,
              address: gstResult.data?.address,
            },
          });
        }
      }
    }

    // Attach gst_verified for scoring
    userDoc.gst_verified = gstVerified;

    // ──────────────────────────────
    // Step 3: Resolve Tender
    // ──────────────────────────────
    let tenderDoc;

    if (tender._id || tender.id) {
      tenderDoc = await Tender.findById(tender._id || tender.id);
    }

    if (!tenderDoc) {
      tenderDoc = tender; // use provided object
    }

    // ──────────────────────────────
    // Step 4: Run OCR if needed
    // ──────────────────────────────
    let ocrResult = null;

    if (
      tenderDoc.document_url &&
      (!tenderDoc.ocr_processed || !tenderDoc.parsed_requirements?.experience_required)
    ) {
      ocrResult = await processTenderOCR(tenderDoc.document_url);

      if (ocrResult.success && ocrResult.data) {
        tenderDoc.parsed_requirements = {
          ...tenderDoc.parsed_requirements,
          ...ocrResult.data,
        };

        // Update DB record if found
        if (tenderDoc._id) {
          await Tender.findByIdAndUpdate(tenderDoc._id, {
            parsed_requirements: tenderDoc.parsed_requirements,
            ocr_processed: true,
          });
        }
      }
    }

    // ──────────────────────────────
    // Step 5: Run Scoring Algorithm
    // ──────────────────────────────
    const scoringResult = runScoring(userDoc, tenderDoc);

    // ──────────────────────────────
    // Step 6: Save Match to DB (if both are DB records)
    // ──────────────────────────────
    let matchRecord = null;

    if (userDoc._id && tenderDoc._id) {
      try {
        matchRecord = await Match.findOneAndUpdate(
          { user_id: userDoc._id, tender_id: tenderDoc._id },
          {
            score: scoringResult.score,
            recommendation: scoringResult.recommendation,
            analysis_html: scoringResult.analysis_html,
            score_breakdown: scoringResult.breakdown,
            reasons: scoringResult.reasons,
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
      } catch (matchErr) {
        console.error('Match save error (non-critical):', matchErr.message);
      }
    }

    // ──────────────────────────────
    // Step 7: Return Response
    // ──────────────────────────────
    return res.json({
      success: true,
      score: scoringResult.score,
      recommendation: scoringResult.recommendation,
      analysis_html: scoringResult.analysis_html,
      breakdown: scoringResult.breakdown,
      reasons: scoringResult.reasons,
      gst_verified: gstVerified,
      gst_data: gstData,
      ocr_processed: ocrResult?.success || tenderDoc.ocr_processed || false,
      match_id: matchRecord?._id || null,
    });
  } catch (error) {
    console.error('Evaluation Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Get all evaluations (matches)
 * @route  GET /api/evaluations
 */
const getAllEvaluations = async (req, res) => {
  try {
    const matches = await Match.find()
      .populate('user_id', 'company_name gstin sector')
      .populate('tender_id', 'title organization sector deadline')
      .sort({ created_at: -1 });

    res.json({ success: true, count: matches.length, data: matches });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Get evaluation by match ID
 * @route  GET /api/evaluations/:id
 */
const getEvaluationById = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('user_id')
      .populate('tender_id');

    if (!match) {
      return res.status(404).json({ success: false, message: 'Evaluation not found' });
    }
    res.json({ success: true, data: match });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { evaluateTender, getAllEvaluations, getEvaluationById };
