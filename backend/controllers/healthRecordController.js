const HealthRecord = require('../models/HealthRecord');
const User = require('../models/User');
const mongoose = require('mongoose');

// @desc    Get all health records for user
// @route   GET /api/health-records
// @access  Private
const getHealthRecords = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query based on user type
    const query = {};
    
    if (req.user.userType === 'doctor') {
      // Doctors can see all health records (for now)
      // In a real system, you might want to restrict this based on permissions
    } else {
      // Workers can only see their own records
      query.patientId = req.user._id;
    }

    // Add date range filter
    if (req.query.startDate || req.query.endDate) {
      query.recordDate = {};
      if (req.query.startDate) {
        query.recordDate.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.recordDate.$lte = new Date(req.query.endDate);
      }
    }

    // Add record type filter
    if (req.query.recordType) {
      query.recordType = req.query.recordType;
    }

    // Add status filter
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Add search filter
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { 'healthcareProvider.name': { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const healthRecords = await HealthRecord.find(query)
      .populate('patientId', 'firstName lastName email phone profileImage')
      .skip(skip)
      .limit(limit)
      .sort({ recordDate: -1 });

    const total = await HealthRecord.countDocuments(query);

    res.status(200).json({
      success: true,
      count: healthRecords.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: healthRecords
    });
  } catch (error) {
    console.error('Get health records error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get health records for specific patient
// @route   GET /api/health-records/patient/:patientId
// @access  Private (Doctor or patient themselves)
const getPatientHealthRecords = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { patientId: req.params.patientId };

    // Add date range filter
    if (req.query.startDate || req.query.endDate) {
      query.recordDate = {};
      if (req.query.startDate) {
        query.recordDate.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.recordDate.$lte = new Date(req.query.endDate);
      }
    }

    // Add record type filter
    if (req.query.recordType) {
      query.recordType = req.query.recordType;
    }

    const healthRecords = await HealthRecord.find(query)
      .populate('patientId', 'firstName lastName email phone profileImage')
      .skip(skip)
      .limit(limit)
      .sort({ recordDate: -1 });

    const total = await HealthRecord.countDocuments(query);

    res.status(200).json({
      success: true,
      count: healthRecords.length,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      data: healthRecords
    });
  } catch (error) {
    console.error('Get patient health records error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single health record
// @route   GET /api/health-records/:id
// @access  Private
const getHealthRecord = async (req, res) => {
  try {
    const healthRecord = await HealthRecord.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone profileImage');

    if (!healthRecord) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found'
      });
    }

    // Check if user can access this health record
    if (req.user.userType === 'worker' && healthRecord.patientId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this health record'
      });
    }

    res.status(200).json({
      success: true,
      data: healthRecord
    });
  } catch (error) {
    console.error('Get health record error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new health record
// @route   POST /api/health-records
// @access  Private
const createHealthRecord = async (req, res) => {
  try {
    // Ensure worker can only create records for themselves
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

    const healthRecord = await HealthRecord.create(req.body);

    // Populate the created health record
    await healthRecord.populate('patientId', 'firstName lastName email phone profileImage');

    res.status(201).json({
      success: true,
      data: healthRecord
    });
  } catch (error) {
    console.error('Create health record error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during health record creation'
    });
  }
};

// @desc    Update health record
// @route   PUT /api/health-records/:id
// @access  Private
const updateHealthRecord = async (req, res) => {
  try {
    let healthRecord = await HealthRecord.findById(req.params.id);

    if (!healthRecord) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found'
      });
    }

    // Check if user can update this health record
    if (req.user.userType === 'worker' && healthRecord.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this health record'
      });
    }

    // Update health record
    healthRecord = await HealthRecord.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('patientId', 'firstName lastName email phone profileImage');

    res.status(200).json({
      success: true,
      data: healthRecord
    });
  } catch (error) {
    console.error('Update health record error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during health record update'
    });
  }
};

// @desc    Delete health record
// @route   DELETE /api/health-records/:id
// @access  Private
const deleteHealthRecord = async (req, res) => {
  try {
    const healthRecord = await HealthRecord.findById(req.params.id);

    if (!healthRecord) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found'
      });
    }

    // Check if user can delete this health record
    if (req.user.userType === 'worker' && healthRecord.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this health record'
      });
    }

    // Soft delete - set status to deleted
    healthRecord.status = 'deleted';
    await healthRecord.save();

    res.status(200).json({
      success: true,
      message: 'Health record deleted successfully'
    });
  } catch (error) {
    console.error('Delete health record error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during health record deletion'
    });
  }
};

// @desc    Share health record with another user
// @route   POST /api/health-records/:id/share
// @access  Private
const shareHealthRecord = async (req, res) => {
  try {
    const healthRecord = await HealthRecord.findById(req.params.id);

    if (!healthRecord) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found'
      });
    }

    // Check if user can share this health record
    if (req.user.userType === 'worker' && healthRecord.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to share this health record'
      });
    }

    const { userId, permission = 'view' } = req.body;

    // Verify the user to share with exists
    const userToShare = await User.findById(userId);
    if (!userToShare) {
      return res.status(404).json({
        success: false,
        message: 'User to share with not found'
      });
    }

    // Check if already shared with this user
    const existingShare = healthRecord.shareWith.find(
      share => share.userId.toString() === userId.toString()
    );

    if (existingShare) {
      return res.status(400).json({
        success: false,
        message: 'Health record is already shared with this user'
      });
    }

    // Add to share list
    healthRecord.shareWith.push({
      userId,
      permission
    });

    await healthRecord.save();

    res.status(200).json({
      success: true,
      message: 'Health record shared successfully',
      data: healthRecord
    });
  } catch (error) {
    console.error('Share health record error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during health record sharing'
    });
  }
};

// @desc    Remove health record sharing
// @route   DELETE /api/health-records/:id/share/:userId
// @access  Private
const removeHealthRecordSharing = async (req, res) => {
  try {
    const healthRecord = await HealthRecord.findById(req.params.id);

    if (!healthRecord) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found'
      });
    }

    // Check if user can manage sharing for this health record
    if (req.user.userType === 'worker' && healthRecord.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to manage sharing for this health record'
      });
    }

    // Remove from share list
    healthRecord.shareWith = healthRecord.shareWith.filter(
      share => share.userId.toString() !== req.params.userId.toString()
    );

    await healthRecord.save();

    res.status(200).json({
      success: true,
      message: 'Health record sharing removed successfully',
      data: healthRecord
    });
  } catch (error) {
    console.error('Remove health record sharing error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during health record sharing removal'
    });
  }
};

// @desc    Get health record statistics
// @route   GET /api/health-records/stats/:patientId
// @access  Private (Doctor or patient themselves)
const getHealthRecordStats = async (req, res) => {
  try {
    const patientId = req.params.patientId;

    // Get record counts by type
    const recordTypes = await HealthRecord.aggregate([
      { $match: { patientId: mongoose.Types.ObjectId(patientId), status: 'active' } },
      { $group: { _id: '$recordType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Get recent records
    const recentRecords = await HealthRecord.find({
      patientId,
      status: 'active'
    })
    .sort({ recordDate: -1 })
    .limit(5)
    .select('title recordType recordDate');

    // Get health trends (e.g., blood pressure, weight)
    const vitalSigns = await HealthRecord.find({
      patientId,
      status: 'active',
      'medicalData.vitalSigns': { $exists: true }
    })
    .sort({ recordDate: -1 })
    .limit(10)
    .select('recordDate medicalData.vitalSigns');

    res.status(200).json({
      success: true,
      data: {
        recordTypes,
        recentRecords,
        vitalSigns
      }
    });
  } catch (error) {
    console.error('Get health record stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getHealthRecords,
  getPatientHealthRecords,
  getHealthRecord,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
  shareHealthRecord,
  removeHealthRecordSharing,
  getHealthRecordStats
};
