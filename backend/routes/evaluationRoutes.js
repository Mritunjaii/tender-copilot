const express = require('express');
const router = express.Router();
const {
  evaluateTender,
  getAllEvaluations,
  getEvaluationById,
} = require('../controllers/evaluationController');

router.post('/evaluate-tender', evaluateTender);
router.get('/evaluations', getAllEvaluations);
router.get('/evaluations/:id', getEvaluationById);

module.exports = router;
