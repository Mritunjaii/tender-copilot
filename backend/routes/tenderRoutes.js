const express  = require('express');
const router   = express.Router();
const multer   = require('multer');
const {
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
} = require('../controllers/tenderController');
const { uploadTenderPDF, uploadPDFForExistingTender } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');

// Multer — memory storage (buffer piped to Cloudinary, no local disk needed)
const upload = multer({
  storage: multer.memoryStorage(),
  limits:  { fileSize: 20 * 1024 * 1024 }, // 20 MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
});

// ── Public routes (no auth) ────────────────────────────────────────────────
router.get('/public',       getPublicTenders);
router.post('/seed',        seedTenders);

// ── Auth-required ──────────────────────────────────────────────────────────
router.get('/recommended',  protect, getRecommendedTenders);

// ── PDF Upload → Cloudinary → OCR webhook ─────────────────────────────────
// Create a brand-new tender by uploading a PDF
router.post('/upload-pdf',  upload.single('file'), uploadTenderPDF);

// ── Standard CRUD ─────────────────────────────────────────────────────────
router.get('/',             getAllTenders);
router.post('/',            createTender);
router.get('/:id',          getTenderById);
router.get('/:id/check-fit',protect, checkTenderFit);
router.put('/:id',          updateTender);
router.delete('/:id',       deleteTender);
router.post('/:id/process-ocr',  processTenderOCRRoute);
// Attach / replace PDF for an existing tender
router.post('/:id/upload-pdf',   upload.single('file'), uploadPDFForExistingTender);

// Multer error handler
router.use((err, req, res, next) => {
  if (err.message === 'Only PDF files are allowed') {
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large. Maximum size is 20 MB.' });
  }
  next(err);
});

module.exports = router;
