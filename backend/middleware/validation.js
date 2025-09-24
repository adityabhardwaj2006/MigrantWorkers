const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// User registration validation
const validateUserRegistration = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('phone')
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be exactly 10 digits'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Please provide a valid date of birth')
    .custom((value) => {
      const birthDate = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 0 || age > 120) {
        throw new Error('Please provide a valid date of birth');
      }
      return true;
    }),
  
  body('gender')
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),
  
  body('userType')
    .isIn(['worker', 'doctor'])
    .withMessage('User type must be worker or doctor'),
  
  body('address.city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  
  body('address.state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),
  
  body('address.pincode')
    .matches(/^[0-9]{6}$/)
    .withMessage('Pincode must be exactly 6 digits'),
  
  body('emergencyContact.name')
    .trim()
    .notEmpty()
    .withMessage('Emergency contact name is required'),
  
  body('emergencyContact.phone')
    .matches(/^[0-9]{10}$/)
    .withMessage('Emergency contact phone must be exactly 10 digits'),
  
  body('emergencyContact.relationship')
    .trim()
    .notEmpty()
    .withMessage('Emergency contact relationship is required'),
  
  body('preferredLanguage')
    .optional()
    .isIn(['en', 'hi', 'ml', 'ta', 'kn', 'te', 'bn', 'or'])
    .withMessage('Invalid language preference'),
  
  handleValidationErrors
];

// User login validation
const validateUserLogin = [
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('phone')
    .optional()
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be exactly 10 digits'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  // Custom validation to ensure either email or phone is provided
  body().custom((value, { req }) => {
    if (!req.body.email && !req.body.phone) {
      throw new Error('Either email or phone number is required');
    }
    return true;
  }),
  
  handleValidationErrors
];

// Health record validation
const validateHealthRecord = [
  body('recordType')
    .isIn([
      'general_checkup', 'vaccination', 'blood_test', 'blood_pressure',
      'blood_sugar', 'lab_test', 'prescription', 'medical_certificate',
      'emergency_visit', 'specialist_consultation', 'other'
    ])
    .withMessage('Invalid record type'),
  
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Record title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  
  body('recordDate')
    .isISO8601()
    .withMessage('Please provide a valid record date'),
  
  body('healthcareProvider.name')
    .trim()
    .notEmpty()
    .withMessage('Healthcare provider name is required'),
  
  body('healthcareProvider.type')
    .isIn(['hospital', 'clinic', 'doctor', 'nurse', 'pharmacy', 'lab', 'other'])
    .withMessage('Invalid healthcare provider type'),
  
  handleValidationErrors
];

// Appointment validation
const validateAppointment = [
  body('appointmentDate')
    .isISO8601()
    .withMessage('Please provide a valid appointment date')
    .custom((value) => {
      const appointmentDate = new Date(value);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (appointmentDate < today) {
        throw new Error('Appointment date cannot be in the past');
      }
      return true;
    }),
  
  body('appointmentTime')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid time format (HH:MM)'),
  
  body('appointmentType')
    .isIn([
      'general_consultation', 'follow_up', 'emergency', 'video_call',
      'in_person', 'specialist_consultation', 'vaccination', 'lab_test', 'other'
    ])
    .withMessage('Invalid appointment type'),
  
  body('reason')
    .trim()
    .notEmpty()
    .withMessage('Reason for appointment is required')
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters'),
  
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  
  body('location.type')
    .isIn(['hospital', 'clinic', 'video_call', 'home_visit'])
    .withMessage('Invalid location type'),
  
  handleValidationErrors
];

// Consultation validation
const validateConsultation = [
  body('consultationType')
    .isIn([
      'initial_consultation', 'follow_up', 'emergency_consultation',
      'video_consultation', 'phone_consultation', 'second_opinion', 'specialist_referral'
    ])
    .withMessage('Invalid consultation type'),
  
  body('chiefComplaint')
    .trim()
    .notEmpty()
    .withMessage('Chief complaint is required')
    .isLength({ max: 500 })
    .withMessage('Chief complaint cannot exceed 500 characters'),
  
  body('historyOfPresentIllness')
    .optional()
    .isLength({ max: 2000 })
    .withMessage('History cannot exceed 2000 characters'),
  
  body('assessment.primaryDiagnosis.condition')
    .trim()
    .notEmpty()
    .withMessage('Primary diagnosis is required'),
  
  handleValidationErrors
];

// ObjectId validation
const validateObjectId = (paramName) => [
  param(paramName)
    .isMongoId()
    .withMessage(`Invalid ${paramName} ID format`),
  
  handleValidationErrors
];

// Pagination validation
const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  handleValidationErrors
];

// Date range validation
const validateDateRange = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be in valid ISO format'),
  
  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be in valid ISO format')
    .custom((value, { req }) => {
      if (req.query.startDate && new Date(value) < new Date(req.query.startDate)) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
  
  handleValidationErrors
];

// Doctor creation validation
const validateDoctorCreation = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('phone')
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be exactly 10 digits'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Please provide a valid date of birth')
    .custom((value) => {
      const birthDate = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 0 || age > 120) {
        throw new Error('Please provide a valid date of birth');
      }
      return true;
    }),
  
  body('gender')
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),
  
  body('address.city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  
  body('address.state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),
  
  body('address.pincode')
    .matches(/^[0-9]{6}$/)
    .withMessage('Pincode must be exactly 6 digits'),
  
  body('emergencyContact.name')
    .trim()
    .notEmpty()
    .withMessage('Emergency contact name is required'),
  
  body('emergencyContact.phone')
    .matches(/^[0-9]{10}$/)
    .withMessage('Emergency contact phone must be exactly 10 digits'),
  
  body('emergencyContact.relationship')
    .trim()
    .notEmpty()
    .withMessage('Emergency contact relationship is required'),
  
  body('aadhaarNumber')
    .optional()
    .matches(/^[0-9]{12}$/)
    .withMessage('Aadhaar number must be exactly 12 digits'),
  
  body('preferredLanguage')
    .optional()
    .isIn(['en', 'hi', 'ml', 'ta', 'kn', 'te', 'bn', 'or'])
    .withMessage('Invalid language preference'),
  
  // Doctor-specific validations
  body('licenseNumber')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('License number cannot be empty if provided'),
  
  body('specialization')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Specialization cannot exceed 100 characters'),
  
  body('experience')
    .optional()
    .isInt({ min: 0, max: 50 })
    .withMessage('Experience must be between 0 and 50 years'),
  
  body('qualifications')
    .optional()
    .isArray()
    .withMessage('Qualifications must be an array'),
  
  body('qualifications.*.degree')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Degree is required for each qualification'),
  
  body('qualifications.*.institution')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Institution is required for each qualification'),
  
  body('qualifications.*.year')
    .optional()
    .isInt({ min: 1950, max: new Date().getFullYear() })
    .withMessage('Year must be a valid year'),
  
  body('hospitalAffiliations')
    .optional()
    .isArray()
    .withMessage('Hospital affiliations must be an array'),
  
  body('hospitalAffiliations.*.name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Hospital name is required for each affiliation'),
  
  handleValidationErrors
];

// User (worker) creation validation
const validateUserCreation = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters'),
  
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('phone')
    .matches(/^[0-9]{10}$/)
    .withMessage('Phone number must be exactly 10 digits'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Please provide a valid date of birth')
    .custom((value) => {
      const birthDate = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 0 || age > 120) {
        throw new Error('Please provide a valid date of birth');
      }
      return true;
    }),
  
  body('gender')
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender must be male, female, or other'),
  
  body('address.city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),
  
  body('address.state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),
  
  body('address.pincode')
    .matches(/^[0-9]{6}$/)
    .withMessage('Pincode must be exactly 6 digits'),
  
  body('emergencyContact.name')
    .trim()
    .notEmpty()
    .withMessage('Emergency contact name is required'),
  
  body('emergencyContact.phone')
    .matches(/^[0-9]{10}$/)
    .withMessage('Emergency contact phone must be exactly 10 digits'),
  
  body('emergencyContact.relationship')
    .trim()
    .notEmpty()
    .withMessage('Emergency contact relationship is required'),
  
  body('aadhaarNumber')
    .optional()
    .matches(/^[0-9]{12}$/)
    .withMessage('Aadhaar number must be exactly 12 digits'),
  
  body('preferredLanguage')
    .optional()
    .isIn(['en', 'hi', 'ml', 'ta', 'kn', 'te', 'bn', 'or'])
    .withMessage('Invalid language preference'),
  
  // Worker-specific validations
  body('occupation')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Occupation cannot exceed 100 characters'),
  
  body('employerName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Employer name cannot exceed 100 characters'),
  
  body('workLocation')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Work location cannot exceed 200 characters'),
  
  body('workPermitNumber')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Work permit number cannot exceed 50 characters'),
  
  handleValidationErrors
];

// File upload validation
const validateFileUpload = (allowedTypes = ['image/jpeg', 'image/png', 'application/pdf']) => [
  body('file')
    .custom((value, { req }) => {
      if (!req.file) {
        throw new Error('File is required');
      }
      
      if (!allowedTypes.includes(req.file.mimetype)) {
        throw new Error(`File type not allowed. Allowed types: ${allowedTypes.join(', ')}`);
      }
      
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (req.file.size > maxSize) {
        throw new Error('File size cannot exceed 5MB');
      }
      
      return true;
    }),
  
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  validateUserRegistration,
  validateUserLogin,
  validateDoctorCreation,
  validateUserCreation,
  validateHealthRecord,
  validateAppointment,
  validateConsultation,
  validateObjectId,
  validatePagination,
  validateDateRange,
  validateFileUpload
};
