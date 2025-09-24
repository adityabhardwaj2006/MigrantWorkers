const Appointment = require('../models/Appointment');
const User = require('../models/User');

// @desc    Get all appointments for user
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res) => {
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
      query.appointmentDate = {};
      if (req.query.startDate) {
        query.appointmentDate.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.appointmentDate.$lte = new Date(req.query.endDate);
      }
    }

    // Add status filter
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Add type filter
    if (req.query.type) {
      query.appointmentType = req.query.type;
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'firstName lastName email phone profileImage')
      .populate('doctorId', 'firstName lastName email phone profileImage doctorInfo.specialization')
      .skip(skip)
      .limit(limit)
      .sort({ appointmentDate: 1, appointmentTime: 1 });

    const total = await Appointment.countDocuments(query);

    res.status(200).json({
      success: true,
      count: appointments.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: appointments
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone profileImage')
      .populate('doctorId', 'firstName lastName email phone profileImage doctorInfo.specialization');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user can access this appointment
    if (!appointment.canAccess(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this appointment'
      });
    }

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private
const createAppointment = async (req, res) => {
  try {
    // Ensure worker can only book for themselves
    if (req.user.userType === 'worker') {
      req.body.patientId = req.user._id;
    }

    // Verify doctor exists
    const doctor = await User.findOne({
      _id: req.body.doctorId,
      userType: 'doctor',
      isActive: true
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Check for conflicting appointments
    const conflictingAppointment = await Appointment.findOne({
      doctorId: req.body.doctorId,
      appointmentDate: req.body.appointmentDate,
      appointmentTime: req.body.appointmentTime,
      status: { $in: ['scheduled', 'confirmed'] }
    });

    if (conflictingAppointment) {
      return res.status(400).json({
        success: false,
        message: 'Doctor is not available at this time'
      });
    }

    const appointment = await Appointment.create(req.body);

    // Populate the created appointment
    await appointment.populate([
      { path: 'patientId', select: 'firstName lastName email phone profileImage' },
      { path: 'doctorId', select: 'firstName lastName email phone profileImage doctorInfo.specialization' }
    ]);

    res.status(201).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during appointment creation'
    });
  }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res) => {
  try {
    let appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user can access this appointment
    if (!appointment.canAccess(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this appointment'
      });
    }

    // Check if appointment can be modified
    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify completed or cancelled appointments'
      });
    }

    // Update appointment
    appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate([
      { path: 'patientId', select: 'firstName lastName email phone profileImage' },
      { path: 'doctorId', select: 'firstName lastName email phone profileImage doctorInfo.specialization' }
    ]);

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during appointment update'
    });
  }
};

// @desc    Cancel appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if user can access this appointment
    if (!appointment.canAccess(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this appointment'
      });
    }

    // Check if appointment can be cancelled
    if (!appointment.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'Appointment cannot be cancelled at this time'
      });
    }

    // Update appointment status
    appointment.status = 'cancelled';
    appointment.cancellation = {
      cancelledBy: req.user._id,
      cancelledAt: new Date(),
      reason: req.body.reason || 'Cancelled by user'
    };

    await appointment.save();

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during appointment cancellation'
    });
  }
};

// @desc    Accept appointment (Doctor only)
// @route   PUT /api/appointments/:id/accept
// @access  Private (Doctor)
const acceptAppointment = async (req, res) => {
  try {
    if (req.user.userType !== 'doctor') {
      return res.status(403).json({
        success: false,
        message: 'Only doctors can accept appointments'
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if doctor owns this appointment
    if (appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to accept this appointment'
      });
    }

    // Check if appointment can be accepted
    if (appointment.status !== 'scheduled') {
      return res.status(400).json({
        success: false,
        message: 'Only scheduled appointments can be accepted'
      });
    }

    // Update appointment status
    appointment.status = 'confirmed';
    await appointment.save();

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    console.error('Accept appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during appointment acceptance'
    });
  }
};

// @desc    Reject appointment (Doctor only)
// @route   PUT /api/appointments/:id/reject
// @access  Private (Doctor)
const rejectAppointment = async (req, res) => {
  try {
    if (req.user.userType !== 'doctor') {
      return res.status(403).json({
        success: false,
        message: 'Only doctors can reject appointments'
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if doctor owns this appointment
    if (appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reject this appointment'
      });
    }

    // Check if appointment can be rejected
    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot reject completed or cancelled appointments'
      });
    }

    // Update appointment status
    appointment.status = 'rejected';
    appointment.cancellation = {
      cancelledBy: req.user._id,
      cancelledAt: new Date(),
      reason: req.body.reason || 'Rejected by doctor'
    };

    await appointment.save();

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    console.error('Reject appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during appointment rejection'
    });
  }
};

// @desc    Complete appointment (Doctor only)
// @route   PUT /api/appointments/:id/complete
// @access  Private (Doctor)
const completeAppointment = async (req, res) => {
  try {
    if (req.user.userType !== 'doctor') {
      return res.status(403).json({
        success: false,
        message: 'Only doctors can complete appointments'
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Check if doctor owns this appointment
    if (appointment.doctorId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to complete this appointment'
      });
    }

    // Check if appointment can be completed
    if (appointment.status !== 'confirmed' && appointment.status !== 'in_progress') {
      return res.status(400).json({
        success: false,
        message: 'Only confirmed or in-progress appointments can be completed'
      });
    }

    // Update appointment status
    appointment.status = 'completed';
    appointment.notes = {
      ...appointment.notes,
      doctorNotes: req.body.doctorNotes || appointment.notes.doctorNotes
    };

    await appointment.save();

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    console.error('Complete appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during appointment completion'
    });
  }
};

module.exports = {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  acceptAppointment,
  rejectAppointment,
  completeAppointment
};
