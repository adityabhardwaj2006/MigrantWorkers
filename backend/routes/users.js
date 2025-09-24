const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validatePagination, validateObjectId, validateUserCreation } = require('../middleware/validation');
const {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');

// User routes
router.post('/', protect, authorize('doctor'), validateUserCreation, createUser);
router.get('/', protect, authorize('doctor'), validatePagination, getUsers);
router.get('/:id', protect, validateObjectId('id'), getUser);
router.put('/:id', protect, validateObjectId('id'), updateUser);
router.delete('/:id', protect, validateObjectId('id'), deleteUser);

module.exports = router;
