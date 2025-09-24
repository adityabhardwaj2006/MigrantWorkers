const express = require('express');
const router = express.Router();
const { protect, canAccessPatientData } = require('../middleware/auth');
const {
  validateHealthRecord,
  validateObjectId,
  validatePagination,
  validateDateRange
} = require('../middleware/validation');
const {
  getHealthRecords,
  getPatientHealthRecords,
  getHealthRecord,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
  shareHealthRecord,
  removeHealthRecordSharing,
  getHealthRecordStats
} = require('../controllers/healthRecordController');

// Health record routes
router.get('/', protect, validatePagination, validateDateRange, getHealthRecords);
router.get('/patient/:patientId', protect, validateObjectId('patientId'), canAccessPatientData, validatePagination, validateDateRange, getPatientHealthRecords);
router.get('/stats/:patientId', protect, validateObjectId('patientId'), canAccessPatientData, getHealthRecordStats);
router.get('/:id', protect, validateObjectId('id'), getHealthRecord);
router.post('/', protect, validateHealthRecord, createHealthRecord);
router.put('/:id', protect, validateObjectId('id'), updateHealthRecord);
router.delete('/:id', protect, validateObjectId('id'), deleteHealthRecord);
router.post('/:id/share', protect, validateObjectId('id'), shareHealthRecord);
router.delete('/:id/share/:userId', protect, validateObjectId('id'), validateObjectId('userId'), removeHealthRecordSharing);

module.exports = router;