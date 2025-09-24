const Consultation = require('../models/Consultation');
const User = require('../models/User');

// @desc    Get all consultations for user
// @route   GET /api/consultations
// @access  Private
const getConsultations = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query based on user type
    const query = {};
    
    if (req.user.userType === 'doctor') {
      query.doctorId = req.user._id;
    } else {
      query.patientId = req.user._id;
    }

    // Add date range filter
    if (req.query.startDate || req.query.endDate) {
      query.consultationDate = {};
      if (req.query.startDate) {
        query.consultationDate.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.consultationDate.$lte = new Date(req.query.endDate);
      }
    }

    // Add consultation type filter
    if (req.query.consultationType) {
      query.consultationType = req.query.consultationType;
    }

    // Add status filter
    if (req.query.status) {
      query.status = req.query.status;
    }

    const consultations = await Consultation.find(query)
      .populate('patientId', 'firstName lastName email phone profileImage')
      .populate('doctorId', 'firstName lastName email phone profileImage doctorInfo.specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime')
      .skip(skip)
      .limit(limit)
      .sort({ consultationDate: -1 });

    const total = await Consultation.countDocuments(query);

    res.status(200).json({
      success: true,
      count: consultations.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: consultations
    });
  } catch (error) {
    console.error('Get consultations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get consultations for specific patient
// @route   GET /api/consultations/patient/:patientId
// @access  Private (Doctor or patient themselves)
const getPatientConsultations = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { patientId: req.params.patientId };

    // Add date range filter
    if (req.query.startDate || req.query.endDate) {
      query.consultationDate = {};
      if (req.query.startDate) {
        query.consultationDate.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.consultationDate.$lte = new Date(req.query.endDate);
      }
    }

    const consultations = await Consultation.find(query)
      .populate('patientId', 'firstName lastName email phone profileImage')
      .populate('doctorId', 'firstName lastName email phone profileImage doctorInfo.specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime')
      .skip(skip)
      .limit(limit)
      .sort({ consultationDate: -1 });

    const total = await Consultation.countDocuments(query);

    res.status(200).json({
      success: true,
      count: consultations.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: consultations
    });
  } catch (error) {
    console.error('Get patient consultations error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single consultation
// @route   GET /api/consultations/:id
// @access  Private
const getConsultation = async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone profileImage')
      .populate('doctorId', 'firstName lastName email phone profileImage doctorInfo.specialization')
      .populate('appointmentId', 'appointmentDate appointmentTime');

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'Consultation not found'
      });
    }

    // Check if user can access this consultation
    if (!consultation.canAccess(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this consultation'
      });
    }

    res.status(200).json({
      success: true,
      data: consultation
    });
  } catch (error) {
    console.error('Get consultation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new consultation
// @route   POST /api/consultations
// @access  Private
const createConsultation = async (req, res) => {
  try {
    // Ensure worker can only create consultations for themselves
    if (req.user.userType === 'worker') {
      req.body.patientId = req.user._id;
    }

    // If patientId is provided, verify the patient exists
    if (req.body.patientId) {
      const patient = await User.findById(req.body.patientId);
      if (!patient || patient.userType !== 'worker') {
        return res.status(404).json({
          success: false,
          message: 'Patient not found'
        });
      }
    }

    // If doctorId is provided, verify the doctor exists
    if (req.body.doctorId) {
      const doctor = await User.findById(req.body.doctorId);
      if (!doctor || doctor.userType !== 'doctor') {
        return res.status(404).json({
          success: false,
          message: 'Doctor not found'
        });
      }
    }

    const consultation = await Consultation.create(req.body);

    // Populate the created consultation
    await consultation.populate([
      { path: 'patientId', select: 'firstName lastName email phone profileImage' },
      { path: 'doctorId', select: 'firstName lastName email phone profileImage doctorInfo.specialization' },
      { path: 'appointmentId', select: 'appointmentDate appointmentTime' }
    ]);

    res.status(201).json({
      success: true,
      data: consultation
    });
  } catch (error) {
    console.error('Create consultation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during consultation creation'
    });
  }
};

// @desc    Update consultation
// @route   PUT /api/consultations/:id
// @access  Private
const updateConsultation = async (req, res) => {
  try {
    let consultation = await Consultation.findById(req.params.id);

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'Consultation not found'
      });
    }

    // Check if user can update this consultation
    if (!consultation.canAccess(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this consultation'
      });
    }

    // Check if consultation can be modified
    if (consultation.status === 'completed' || consultation.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify completed or cancelled consultations'
      });
    }

    // Update consultation
    consultation = await Consultation.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate([
      { path: 'patientId', select: 'firstName lastName email phone profileImage' },
      { path: 'doctorId', select: 'firstName lastName email phone profileImage doctorInfo.specialization' },
      { path: 'appointmentId', select: 'appointmentDate appointmentTime' }
    ]);

    res.status(200).json({
      success: true,
      data: consultation
    });
  } catch (error) {
    console.error('Update consultation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during consultation update'
    });
  }
};

// @desc    Complete consultation (Doctor only)
// @route   PUT /api/consultations/:id/complete
// @access  Private (Doctor)
const completeConsultation = async (req, res) => {
  try {
    if (req.user.userType !== 'doctor') {
      return res.status(403).json({
        success: false,
        message: 'Only doctors can complete consultations'
      });
    }

    const consultation = await Consultation.findById(req.params.id);

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'Consultation not found'
      });
    }

    // Check if doctor owns this consultation
    if (consultation.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to complete this consultation'
      });
    }

    // Check if consultation can be completed
    if (consultation.status === 'completed' || consultation.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Consultation is already completed or cancelled'
      });
    }

    // Update consultation status and add completion data
    consultation.status = 'completed';
    consultation.notes = {
      ...consultation.notes,
      doctorNotes: req.body.doctorNotes || consultation.notes.doctorNotes
    };

    // Add assessment and treatment plan if provided
    if (req.body.assessment) {
      consultation.assessment = { ...consultation.assessment, ...req.body.assessment };
    }

    if (req.body.treatmentPlan) {
      consultation.treatmentPlan = { ...consultation.treatmentPlan, ...req.body.treatmentPlan };
    }

    if (req.body.investigations) {
      consultation.investigations = req.body.investigations;
    }

    if (req.body.referrals) {
      consultation.referrals = req.body.referrals;
    }

    if (req.body.followUpPlan) {
      consultation.followUpPlan = { ...consultation.followUpPlan, ...req.body.followUpPlan };
    }

    await consultation.save();

    res.status(200).json({
      success: true,
      data: consultation
    });
  } catch (error) {
    console.error('Complete consultation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during consultation completion'
    });
  }
};

// @desc    Cancel consultation
// @route   PUT /api/consultations/:id/cancel
// @access  Private
const cancelConsultation = async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id);

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'Consultation not found'
      });
    }

    // Check if user can access this consultation
    if (!consultation.canAccess(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this consultation'
      });
    }

    // Check if consultation can be cancelled
    if (consultation.status === 'completed' || consultation.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Consultation is already completed or cancelled'
      });
    }

    // Update consultation status
    consultation.status = 'cancelled';
    consultation.notes = {
      ...consultation.notes,
      doctorNotes: req.body.reason ? `${consultation.notes.doctorNotes || ''}\nCancellation reason: ${req.body.reason}` : consultation.notes.doctorNotes
    };

    await consultation.save();

    res.status(200).json({
      success: true,
      data: consultation
    });
  } catch (error) {
    console.error('Cancel consultation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during consultation cancellation'
    });
  }
};

// @desc    Add prescription to consultation
// @route   POST /api/consultations/:id/prescription
// @access  Private (Doctor)
const addPrescription = async (req, res) => {
  try {
    if (req.user.userType !== 'doctor') {
      return res.status(403).json({
        success: false,
        message: 'Only doctors can add prescriptions'
      });
    }

    const consultation = await Consultation.findById(req.params.id);

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'Consultation not found'
      });
    }

    // Check if doctor owns this consultation
    if (consultation.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add prescription to this consultation'
      });
    }

    const { medications } = req.body;

    if (!medications || !Array.isArray(medications)) {
      return res.status(400).json({
        success: false,
        message: 'Medications array is required'
      });
    }

    // Add medications to treatment plan
    consultation.treatmentPlan = {
      ...consultation.treatmentPlan,
      medications: [...(consultation.treatmentPlan.medications || []), ...medications]
    };

    await consultation.save();

    res.status(200).json({
      success: true,
      data: consultation
    });
  } catch (error) {
    console.error('Add prescription error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during prescription addition'
    });
  }
};

// @desc    Get consultation summary
// @route   GET /api/consultations/:id/summary
// @access  Private
const getConsultationSummary = async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone')
      .populate('doctorId', 'firstName lastName doctorInfo.specialization');

    if (!consultation) {
      return res.status(404).json({
        success: false,
        message: 'Consultation not found'
      });
    }

    // Check if user can access this consultation
    if (!consultation.canAccess(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this consultation'
      });
    }

    res.status(200).json({
      success: true,
      data: consultation.summary
    });
  } catch (error) {
    console.error('Get consultation summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getConsultations,
  getPatientConsultations,
  getConsultation,
  createConsultation,
  updateConsultation,
  completeConsultation,
  cancelConsultation,
  addPrescription,
  getConsultationSummary
};
