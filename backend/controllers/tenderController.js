const Tender = require('../models/Tender');
const { processTenderOCR } = require('../services/ocrService');
const { getEligibilitySuggestion } = require('../services/eligibilityWebhookService');
const { calculateScore } = require('../utils/scoringAlgorithm');

/**
 * @desc   Create a new tender
 * @route  POST /api/tenders
 */
const createTender = async (req, res) => {
  try {
    const tender = new Tender(req.body);
    await tender.save();

    // Trigger OCR if document_url is provided
    if (tender.document_url && !tender.ocr_processed) {
      // Fire and forget — non-blocking
      processTenderOCR(tender.document_url)
        .then(async (ocrResult) => {
          if (ocrResult.success && ocrResult.data) {
            tender.parsed_requirements = ocrResult.data;
            tender.ocr_processed = true;
            if (ocrResult.ai_summary_html) {
              tender.ai_summary_html = ocrResult.ai_summary_html;
              tender.ai_processed = true;
            }
            await tender.save();
            console.log(`✅ OCR completed for tender: ${tender.tender_id}`);
          }
        })
        .catch((err) => console.error('OCR background error:', err.message));
    }

    res.status(201).json({
      success: true,
      message: 'Tender created successfully',
      data: tender,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Get all tenders with filters
 * @route  GET /api/tenders
 */
const getAllTenders = async (req, res) => {
  try {
    const {
      sector,
      status,
      search,
      state,
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      order = 'desc',
    } = req.query;

    const query = {};

    if (sector) query.sector = { $regex: sector, $options: 'i' };
    if (status) query.status = status;
    if (state) query['location.state'] = { $regex: state, $options: 'i' };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { organization: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOrder = order === 'asc' ? 1 : -1;

    const [tenders, total] = await Promise.all([
      Tender.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(parseInt(limit)),
      Tender.countDocuments(query),
    ]);

    res.json({
      success: true,
      count: tenders.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: tenders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Get single tender by ID
 * @route  GET /api/tenders/:id
 */
const getTenderById = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }
    res.json({ success: true, data: tender });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Update tender
 * @route  PUT /api/tenders/:id
 */
const updateTender = async (req, res) => {
  try {
    const tender = await Tender.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }
    res.json({ success: true, message: 'Tender updated successfully', data: tender });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Delete tender
 * @route  DELETE /api/tenders/:id
 */
const deleteTender = async (req, res) => {
  try {
    const tender = await Tender.findByIdAndDelete(req.params.id);
    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }
    res.json({ success: true, message: 'Tender deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Trigger OCR processing for a tender document
 * @route  POST /api/tenders/:id/process-ocr
 */
const processTenderOCRRoute = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }
    if (!tender.document_url) {
      return res.status(400).json({ success: false, message: 'No document URL found for this tender' });
    }

    const ocrResult = await processTenderOCR(tender.document_url);

    if (ocrResult.success && ocrResult.data) {
      tender.parsed_requirements = ocrResult.data;
      tender.ocr_processed = true;
      if (ocrResult.ai_summary_html) {
        tender.ai_summary_html = ocrResult.ai_summary_html;
        tender.ai_processed = true;
      }
      await tender.save();
    }

    res.json({
      success: ocrResult.success,
      message: ocrResult.message,
      ocr_data: ocrResult.data,
      ai_summary_html: ocrResult.ai_summary_html || null,
      tender,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Seed sample tenders for demo
 * @route  POST /api/tenders/seed
 */
const seedTenders = async (req, res) => {
  try {
    const sampleTenders = [
      {
        title: 'Supply and Installation of Solar Power Plants at Government Schools',
        organization: 'Ministry of New and Renewable Energy (MNRE)',
        sector: 'Renewable Energy',
        location: { city: 'New Delhi', state: 'Delhi', country: 'India' },
        estimated_value: 5000000,
        estimated_value_display: '₹50 Lakh',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        eligibility: ['Valid GST Registration', 'Minimum 3 years experience', 'ISO 9001 certified'],
        source: 'GeM Portal',
        status: 'Active',
        description: 'Installation of 5kW solar power systems across 200 government schools.',
        parsed_requirements: {
          experience_required: 3,
          certifications_required: ['ISO 9001'],
          min_turnover: 2,
          sector: 'Renewable Energy',
          mandatory_conditions: ['GST Registration', 'PAN Card'],
        },
        ocr_processed: true,
        tags: ['solar', 'energy', 'government', 'schools'],
      },
      {
        title: 'IT Infrastructure Modernization for State Data Centers',
        organization: 'National Informatics Centre (NIC)',
        sector: 'IT Services',
        location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
        estimated_value: 25000000,
        estimated_value_display: '₹2.5 Crore',
        deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        eligibility: ['CMM Level 3 or above', 'Minimum 5 years experience', 'Annual turnover ≥ ₹10 Crore'],
        source: 'NIC Portal',
        status: 'Active',
        description: 'End-to-end IT infrastructure upgrade for Karnataka state data centers.',
        parsed_requirements: {
          experience_required: 5,
          certifications_required: ['ISO 9001', 'ISO 27001'],
          min_turnover: 10,
          sector: 'IT Services',
          mandatory_conditions: ['GST Registration', 'EMD Deposit'],
        },
        ocr_processed: true,
        tags: ['IT', 'infrastructure', 'data center', 'NIC'],
      },
      {
        title: 'Construction of Rural Roads Under PMGSY Phase-III',
        organization: 'National Rural Infrastructure Development Agency (NRIDA)',
        sector: 'Construction',
        location: { city: 'Patna', state: 'Bihar', country: 'India' },
        estimated_value: 75000000,
        estimated_value_display: '₹7.5 Crore',
        deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        eligibility: ['Class A contractor', 'Minimum 7 years experience', 'Annual turnover ≥ ₹15 Crore'],
        source: 'eProcure Portal',
        status: 'Active',
        description: 'Construction of all-weather roads connecting rural habitations in Bihar.',
        parsed_requirements: {
          experience_required: 7,
          certifications_required: [],
          min_turnover: 15,
          sector: 'Construction',
          mandatory_conditions: ['Class A Contractor License', 'GST Registration', 'PAN Card'],
        },
        ocr_processed: true,
        tags: ['construction', 'roads', 'PMGSY', 'rural'],
      },
      {
        title: 'Healthcare Equipment Supply to District Hospitals',
        organization: 'State Health Department, Rajasthan',
        sector: 'Healthcare',
        location: { city: 'Jaipur', state: 'Rajasthan', country: 'India' },
        estimated_value: 12000000,
        estimated_value_display: '₹1.2 Crore',
        deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
        eligibility: ['Authorized dealer of medical equipment', 'Valid drug license', 'ISO 13485 preferred'],
        source: 'Rajasthan e-Procurement',
        status: 'Active',
        description: 'Supply of medical diagnostic equipment to 15 district hospitals.',
        parsed_requirements: {
          experience_required: 2,
          certifications_required: ['ISO 13485'],
          min_turnover: 3,
          sector: 'Healthcare',
          mandatory_conditions: ['Drug License', 'GST Registration'],
        },
        ocr_processed: true,
        tags: ['healthcare', 'medical', 'hospital', 'equipment'],
      },
      {
        title: 'Smart City Wi-Fi and Surveillance Project',
        organization: 'Smart City Mission, Pune Municipal Corporation',
        sector: 'Telecom',
        location: { city: 'Pune', state: 'Maharashtra', country: 'India' },
        estimated_value: 45000000,
        estimated_value_display: '₹4.5 Crore',
        deadline: new Date(Date.now() + 50 * 24 * 60 * 60 * 1000),
        eligibility: ['Empanelled with BSNL or TRAI registered', 'Minimum 5 years in telecom', 'Turnover ≥ ₹20 Crore'],
        source: 'Smart City Portal',
        status: 'Active',
        description: 'Deploy 500 Wi-Fi hotspots and 200 surveillance cameras across Pune.',
        parsed_requirements: {
          experience_required: 5,
          certifications_required: ['ISO 9001', 'TRAI Registration'],
          min_turnover: 20,
          sector: 'Telecom',
          mandatory_conditions: ['GST Registration', 'EMD'],
        },
        ocr_processed: true,
        tags: ['smart city', 'Wi-Fi', 'surveillance', 'IoT'],
      },
      {
        title: 'Environmental Consulting for Industrial Pollution Assessment',
        organization: 'Central Pollution Control Board (CPCB)',
        sector: 'Environmental',
        location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
        estimated_value: 8000000,
        estimated_value_display: '₹80 Lakh',
        deadline: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000),
        eligibility: ['NABL accredited lab', 'Minimum 4 years experience', 'Annual turnover ≥ ₹5 Crore'],
        source: 'CPCB Portal',
        status: 'Active',
        description: 'Comprehensive environmental impact assessment for 50 industrial units.',
        parsed_requirements: {
          experience_required: 4,
          certifications_required: ['NABL Accreditation', 'ISO 14001'],
          min_turnover: 5,
          sector: 'Environmental',
          mandatory_conditions: ['GST Registration', 'Lab Accreditation'],
        },
        ocr_processed: true,
        tags: ['environment', 'pollution', 'consulting', 'CPCB'],
      },
    ];

    const existing = await Tender.countDocuments();
    if (existing > 0) {
      return res.json({
        success: true,
        message: `Database already has ${existing} tenders. Skipping seed.`,
        data: [],
      });
    }

    const inserted = await Tender.insertMany(sampleTenders);
    res.status(201).json({
      success: true,
      message: `${inserted.length} sample tenders seeded successfully`,
      data: inserted,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Public tender list — no auth required, with filters
 * @route  GET /api/tenders/public
 */
const getPublicTenders = async (req, res) => {
  try {
    const {
      sector, state, city, search,
      page = 1, limit = 12,
    } = req.query;

    const query = { status: 'Active' };
    if (sector) query.sector = { $regex: sector, $options: 'i' };
    if (state)  query['location.state'] = { $regex: state, $options: 'i' };
    if (city)   query['location.city']  = { $regex: city,  $options: 'i' };
    if (search) {
      query.$or = [
        { title:        { $regex: search, $options: 'i' } },
        { organization: { $regex: search, $options: 'i' } },
        { sector:       { $regex: search, $options: 'i' } },
        { description:  { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [tenders, total] = await Promise.all([
      Tender.find(query)
        .sort({ deadline: 1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-ai_summary_html -parsed_requirements.raw_text'),
      Tender.countDocuments(query),
    ]);

    res.json({
      success: true,
      count: tenders.length,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      data: tenders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Get tenders recommended for logged-in user (scored & sorted)
 * @route  GET /api/tenders/recommended
 */
const getRecommendedTenders = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const tenders = await Tender.find({ status: 'Active' }).limit(100);

    // Score each tender against user profile
    const scored = tenders.map((tender) => {
      const result = calculateScore(user, tender);
      return {
        tender,
        score:          result.score,
        recommendation: result.recommendation,
        breakdown:      result.breakdown,
      };
    });

    // Sort by score descending, then by deadline ascending
    scored.sort((a, b) =>
      b.score !== a.score
        ? b.score - a.score
        : new Date(a.tender.deadline) - new Date(b.tender.deadline)
    );

    const data = scored.map((item) => ({
      ...item.tender.toObject(),
      match_score:          item.score,
      match_recommendation: item.recommendation,
      match_breakdown:      item.breakdown,
    }));

    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Check user fit via n8n OCR pipeline Webhook 2
 * @route  GET /api/tenders/:id/check-fit
 */
const checkTenderFit = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    if (!tender) return res.status(404).json({ success: false, message: 'Tender not found' });
    
    if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated' });

    const fitResult = await getEligibilitySuggestion(req.user, tender);
    res.json({ success: true, fitResult });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createTender,
  getAllTenders,
  getPublicTenders,
  getRecommendedTenders,
  getTenderById,
  updateTender,
  deleteTender,
  processTenderOCRRoute,
  seedTenders,
  checkTenderFit,
};
