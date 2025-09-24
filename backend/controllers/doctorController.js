const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Create a new doctor
// @route   POST /api/doctors
// @access  Private (Admin/Doctor only)
const createDoctor = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      firstName,
      lastName,
      email,
      phone,
      password,
      dateOfBirth,
      gender,
      address,
      emergencyContact,
      aadhaarNumber,
      preferredLanguage,
      licenseNumber,
      specialization,
      experience,
      qualifications,
      hospitalAffiliations
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email or phone number'
      });
    }

    // Check if license number already exists (if provided)
    if (licenseNumber) {
      const existingDoctor = await User.findOne({
        'doctorInfo.licenseNumber': licenseNumber
      });

      if (existingDoctor) {
        return res.status(400).json({
          success: false,
          message: 'Doctor with this license number already exists'
        });
      }
    }

    // Create doctor
    const doctor = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      dateOfBirth,
      gender,
      userType: 'doctor',
      address,
      emergencyContact,
      aadhaarNumber,
      preferredLanguage,
      doctorInfo: {
        licenseNumber,
        specialization,
        experience,
        qualifications: qualifications || [],
        hospitalAffiliations: hospitalAffiliations || []
      }
    });

    res.status(201).json({
      success: true,
      message: 'Doctor created successfully',
      data: doctor.getPublicProfile()
    });
  } catch (error) {
    console.error('Create doctor error:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field} already exists`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during doctor creation'
    });
  }
};

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Private
const getDoctors = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query
    const query = { userType: 'doctor', isActive: true };
    
    if (req.query.specialization) {
      query['doctorInfo.specialization'] = { $regex: req.query.specialization, $options: 'i' };
    }

    if (req.query.search) {
      query.$or = [
        { firstName: { $regex: req.query.search, $options: 'i' } },
        { lastName: { $regex: req.query.search, $options: 'i' } },
        { 'doctorInfo.specialization': { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const doctors = await User.find(query)
      .select('-password -resetPasswordToken -resetPasswordExpire')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: doctors.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: doctors
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single doctor
// @route   GET /api/doctors/:id
// @access  Private
const getDoctor = async (req, res) => {
  try {
    const doctor = await User.findOne({
      _id: req.params.id,
      userType: 'doctor',
      isActive: true
    }).select('-password -resetPasswordToken -resetPasswordExpire');

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    res.status(200).json({
      success: true,
      data: doctor
    });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/:id
// @access  Private (Doctor only)
const updateDoctor = async (req, res) => {
  try {
    const doctor = await User.findOne({
      _id: req.params.id,
      userType: 'doctor',
      isActive: true
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Check if doctor can update this profile
    if (req.user._id.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this doctor profile'
      });
    }

    const fieldsToUpdate = {
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      address: req.body.address,
      emergencyContact: req.body.emergencyContact,
      preferredLanguage: req.body.preferredLanguage,
      profileImage: req.body.profileImage,
      'doctorInfo.specialization': req.body.specialization,
      'doctorInfo.experience': req.body.experience,
      'doctorInfo.qualifications': req.body.qualifications,
      'doctorInfo.hospitalAffiliations': req.body.hospitalAffiliations
    };

    // Remove undefined fields
    Object.keys(fieldsToUpdate).forEach(key => 
      fieldsToUpdate[key] === undefined && delete fieldsToUpdate[key]
    );

    const updatedDoctor = await User.findByIdAndUpdate(
      req.params.id,
      fieldsToUpdate,
      {
        new: true,
        runValidators: true
      }
    ).select('-password -resetPasswordToken -resetPasswordExpire');

    res.status(200).json({
      success: true,
      data: updatedDoctor
    });
  } catch (error) {
    console.error('Update doctor error:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field} already exists`
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error during update'
    });
  }
};

// @desc    Get doctor's patients
// @route   GET /api/doctors/:id/patients
// @access  Private (Doctor only)
const getDoctorPatients = async (req, res) => {
  try {
    const doctor = await User.findOne({
      _id: req.params.id,
      userType: 'doctor',
      isActive: true
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Check if doctor can access this data
    if (req.user._id.toString() !== doctor._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this data'
      });
    }

    // This would require appointments or consultations to find patients
    // For now, return a placeholder
    res.status(200).json({
      success: true,
      message: 'Feature to be implemented - requires appointment/consultation data',
      data: []
    });
  } catch (error) {
    console.error('Get doctor patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  createDoctor,
  getDoctors,
  getDoctor,
  updateDoctor,
  getDoctorPatients
};
