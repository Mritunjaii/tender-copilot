const { calculateScore } = require('../utils/scoringAlgorithm');

/**
 * Run the full eligibility scoring for a user against a tender.
 * @param {Object} user - User/company profile document
 * @param {Object} tender - Tender document
 * @returns {Object} Score, recommendation, breakdown, reasons, and HTML report
 */
const runScoring = (user, tender) => {
  const result = calculateScore(user, tender);
  return result;
};

module.exports = { runScoring };
