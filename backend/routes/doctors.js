const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validatePagination, validateObjectId, validateDoctorCreation } = require('../middleware/validation');
const {
  createDoctor,
  getDoctors,
  getDoctor,
  updateDoctor,
  getDoctorPatients
} = require('../controllers/doctorController');

// Doctor routes
router.post('/', protect, authorize('doctor'), validateDoctorCreation, createDoctor);
router.get('/', protect, validatePagination, getDoctors);
router.get('/:id', protect, validateObjectId('id'), getDoctor);
router.put('/:id', protect, authorize('doctor'), validateObjectId('id'), updateDoctor);
router.get('/:id/patients', protect, authorize('doctor'), validatePagination, getDoctorPatients);

module.exports = router;
