const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  validateAppointment,
  validateObjectId,
  validatePagination,
  validateDateRange
} = require('../middleware/validation');
const {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  acceptAppointment,
  rejectAppointment,
  completeAppointment
} = require('../controllers/appointmentController');

// Appointment routes
router.get('/', protect, validatePagination, validateDateRange, getAppointments);
router.get('/:id', protect, validateObjectId('id'), getAppointment);
router.post('/', protect, validateAppointment, createAppointment);
router.put('/:id', protect, validateObjectId('id'), updateAppointment);
router.put('/:id/cancel', protect, validateObjectId('id'), cancelAppointment);
router.put('/:id/accept', protect, validateObjectId('id'), acceptAppointment);
router.put('/:id/reject', protect, validateObjectId('id'), rejectAppointment);
router.put('/:id/complete', protect, validateObjectId('id'), completeAppointment);

module.exports = router;