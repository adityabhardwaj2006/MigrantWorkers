const express = require('express');
const router = express.Router();
const { protect, canAccessPatientData } = require('../middleware/auth');
const {
  validateConsultation,
  validateObjectId,
  validatePagination,
  validateDateRange
} = require('../middleware/validation');
const {
  getConsultations,
  getPatientConsultations,
  getConsultation,
  createConsultation,
  updateConsultation,
  completeConsultation,
  cancelConsultation,
  addPrescription,
  getConsultationSummary
} = require('../controllers/consultationController');

// Consultation routes
router.get('/', protect, validatePagination, validateDateRange, getConsultations);
router.get('/patient/:patientId', protect, validateObjectId('patientId'), canAccessPatientData, validatePagination, validateDateRange, getPatientConsultations);
router.get('/:id', protect, validateObjectId('id'), getConsultation);
router.get('/:id/summary', protect, validateObjectId('id'), getConsultationSummary);
router.post('/', protect, validateConsultation, createConsultation);
router.put('/:id', protect, validateObjectId('id'), updateConsultation);
router.put('/:id/complete', protect, validateObjectId('id'), completeConsultation);
router.put('/:id/cancel', protect, validateObjectId('id'), cancelConsultation);
router.post('/:id/prescription', protect, validateObjectId('id'), addPrescription);

module.exports = router;