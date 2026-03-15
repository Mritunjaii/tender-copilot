const Tender = require('../models/Tender');
const { uploadPDFToCloudinary } = require('../services/uploadService');
const { processTenderOCR } = require('../services/ocrService');

/**
 * @desc   Upload a PDF, create a tender, trigger OCR pipeline
 * @route  POST /api/tenders/upload-pdf
 * @body   multipart/form-data: file + optional tender metadata fields
 */
const uploadTenderPDF = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No PDF file uploaded. Use field name "file".' });
    }
    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ success: false, message: 'Only PDF files are accepted.' });
    }

    // ── 1. Upload to Cloudinary ───────────────────────────────────────────
    console.log(`📤 Uploading "${req.file.originalname}" to Cloudinary…`);
    const uploadResult = await uploadPDFToCloudinary(req.file.buffer, req.file.originalname);
    console.log(`✅ Cloudinary upload done: ${uploadResult.url}`);

    // ── 2. Build tender document ──────────────────────────────────────────
    const tenderData = {
      title: req.body.title || req.file.originalname.replace(/\.pdf$/i, '').replace(/_/g, ' '),
      organization: req.body.organization || 'Unknown Organization',
      sector: req.body.sector || 'General',
      status: req.body.status || 'Active',
      source: req.body.source || 'Uploaded',
      description: req.body.description || '',
      document_url: uploadResult.url,
      cloudinary_public_id: uploadResult.public_id,
      deadline: req.body.deadline ? new Date(req.body.deadline) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      estimated_value: Number(req.body.estimated_value) || 0,
      estimated_value_display: req.body.estimated_value_display || '',
      location: {
        city: req.body.city || '',
        state: req.body.state || '',
        country: req.body.country || 'India',
      },
      eligibility: req.body.eligibility
        ? (Array.isArray(req.body.eligibility) ? req.body.eligibility : req.body.eligibility.split(',').map((s) => s.trim()))
        : [],
      tags: req.body.tags
        ? (Array.isArray(req.body.tags) ? req.body.tags : req.body.tags.split(',').map((s) => s.trim()))
        : [],
    };

    const tender = new Tender(tenderData);
    await tender.save();
    console.log(`💾 Tender saved: ${tender._id}`);

    // ── 3. Fire OCR webhook asynchronously with the Cloudinary URL ────────
    console.log(`🤖 Sending to OCR pipeline: ${uploadResult.url}`);
    processTenderOCR(uploadResult.url)
      .then(async (ocrResult) => {
        if (ocrResult.success) {
          const updates = { ocr_processed: true };
          if (ocrResult.data) updates.parsed_requirements = ocrResult.data;
          if (ocrResult.ai_summary_html) { updates.ai_summary_html = ocrResult.ai_summary_html; updates.ai_processed = true; }
          if (ocrResult.description) updates.description = ocrResult.description;
          if (ocrResult.eligibility_text) updates.eligibility_text = ocrResult.eligibility_text;

          // Merge AI Extracted Metadata (overwriting fallbacks)
          if (ocrResult.extracted_meta) {
            const m = ocrResult.extracted_meta;
            if (m.title && m.title.length > 5) updates.title = m.title;
            if (m.organization)                updates.organization = m.organization;
            if (m.sector)                      updates.sector = m.sector;
            if (m.city)                        updates['location.city'] = m.city;
            if (m.state)                       updates['location.state'] = m.state;
            if (m.country)                     updates['location.country'] = m.country;
            if (m.estimated_value)             updates.estimated_value = m.estimated_value;
            if (m.estimated_value_display)     updates.estimated_value_display = m.estimated_value_display;
            if (m.deadline)                    updates.deadline = new Date(m.deadline);
            if (m.eligibility && m.eligibility.length > 0) updates.eligibility = m.eligibility;
            if (m.tags && m.tags.length > 0)               updates.tags = m.tags;
          }

          await Tender.findByIdAndUpdate(tender._id, { $set: updates });
          console.log(`✅ OCR + AI summary stored for tender: ${tender._id}`);
        }
      })
      .catch((err) => console.error('❌ OCR background error:', err.message));

    // ── 4. Respond immediately (OCR runs in background) ──────────────────
    res.status(201).json({
      success: true,
      message: 'PDF uploaded to Cloudinary, tender saved, OCR pipeline triggered.',
      data: {
        tender_id: tender._id,
        document_url: uploadResult.url,
        public_id: uploadResult.public_id,
        file_size_kb: Math.round(uploadResult.bytes / 1024),
        tender,
      },
    });
  } catch (error) {
    console.error('Upload error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Upload a PDF for an EXISTING tender and trigger OCR
 * @route  POST /api/tenders/:id/upload-pdf
 */
const uploadPDFForExistingTender = async (req, res) => {
  try {
    const tender = await Tender.findById(req.params.id);
    if (!tender) {
      return res.status(404).json({ success: false, message: 'Tender not found' });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No PDF file uploaded.' });
    }

    // Upload to Cloudinary
    const uploadResult = await uploadPDFToCloudinary(req.file.buffer, req.file.originalname);

    // Update tender with document URL
    tender.document_url = uploadResult.url;
    tender.cloudinary_public_id = uploadResult.public_id;
    tender.ocr_processed = false;
    tender.ai_processed = false;
    await tender.save();

    // Trigger OCR
    processTenderOCR(uploadResult.url)
      .then(async (ocrResult) => {
        if (ocrResult.success) {
          const updates = { ocr_processed: true };
          if (ocrResult.data) updates.parsed_requirements = ocrResult.data;
          if (ocrResult.ai_summary_html) { updates.ai_summary_html = ocrResult.ai_summary_html; updates.ai_processed = true; }
          if (ocrResult.description) updates.description = ocrResult.description;
          if (ocrResult.eligibility_text) updates.eligibility_text = ocrResult.eligibility_text;

          if (ocrResult.extracted_meta) {
            const m = ocrResult.extracted_meta;
            if (m.title && m.title.length > 5) updates.title = m.title;
            if (m.organization)                updates.organization = m.organization;
            if (m.sector)                      updates.sector = m.sector;
            if (m.city)                        updates['location.city'] = m.city;
            if (m.state)                       updates['location.state'] = m.state;
            if (m.country)                     updates['location.country'] = m.country;
            if (m.estimated_value)             updates.estimated_value = m.estimated_value;
            if (m.estimated_value_display)     updates.estimated_value_display = m.estimated_value_display;
            if (m.deadline)                    updates.deadline = new Date(m.deadline);
            if (m.eligibility && m.eligibility.length > 0) updates.eligibility = m.eligibility;
            if (m.tags && m.tags.length > 0)               updates.tags = m.tags;
          }

          await Tender.findByIdAndUpdate(tender._id, { $set: updates });
          console.log(`✅ OCR + AI summary stored for tender: ${tender._id}`);
        }
      })
      .catch((err) => console.error('❌ OCR error:', err.message));

    res.json({
      success: true,
      message: 'PDF uploaded, OCR pipeline triggered.',
      data: {
        tender_id: tender._id,
        document_url: uploadResult.url,
        public_id: uploadResult.public_id,
        file_size_kb: Math.round(uploadResult.bytes / 1024),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { uploadTenderPDF, uploadPDFForExistingTender };
