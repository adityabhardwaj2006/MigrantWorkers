const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
  // Patient reference
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Patient ID is required']
  },
  
  // Record type
  recordType: {
    type: String,
    enum: [
      'general_checkup',
      'vaccination',
      'blood_test',
      'blood_pressure',
      'blood_sugar',
      'lab_test',
      'prescription',
      'medical_certificate',
      'emergency_visit',
      'specialist_consultation',
      'other'
    ],
    required: [true, 'Record type is required']
  },
  
  // Record title
  title: {
    type: String,
    required: [true, 'Record title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  
  // Record description
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  
  // Date of the health record
  recordDate: {
    type: Date,
    required: [true, 'Record date is required']
  },
  
  // Healthcare provider information
  healthcareProvider: {
    name: {
      type: String,
      required: [true, 'Healthcare provider name is required'],
      trim: true
    },
    type: {
      type: String,
      enum: ['hospital', 'clinic', 'doctor', 'nurse', 'pharmacy', 'lab', 'other'],
      required: [true, 'Healthcare provider type is required']
    },
    address: {
      type: String,
      trim: true
    },
    phone: {
      type: String,
      match: [/^[0-9]{10}$/, 'Phone number must be 10 digits'],
      trim: true
    },
    email: {
      type: String,
      trim: true
    }
  },
  
  // Medical data
  medicalData: {
    // Vital signs
    vitalSigns: {
      bloodPressure: {
        systolic: Number,
        diastolic: Number,
        unit: { type: String, default: 'mmHg' }
      },
      heartRate: {
        value: Number,
        unit: { type: String, default: 'bpm' }
      },
      temperature: {
        value: Number,
        unit: { type: String, default: '°C' }
      },
      weight: {
        value: Number,
        unit: { type: String, default: 'kg' }
      },
      height: {
        value: Number,
        unit: { type: String, default: 'cm' }
      },
      bloodSugar: {
        value: Number,
        unit: { type: String, default: 'mg/dL' },
        type: { type: String, enum: ['fasting', 'postprandial', 'random'] }
      }
    },
    
    // Lab results
    labResults: [{
      testName: String,
      result: String,
      normalRange: String,
      unit: String,
      status: { type: String, enum: ['normal', 'abnormal', 'critical'] }
    }],
    
    // Diagnosis
    diagnosis: [{
      condition: String,
      icdCode: String,
      severity: { type: String, enum: ['mild', 'moderate', 'severe'] },
      notes: String
    }],
    
    // Medications
    medications: [{
      name: String,
      dosage: String,
      frequency: String,
      duration: String,
      instructions: String,
      prescribedBy: String
    }],
    
    // Vaccinations
    vaccinations: [{
      vaccineName: String,
      batchNumber: String,
      administeredBy: String,
      nextDueDate: Date
    }]
  },
  
  // Attachments
  attachments: [{
    fileName: String,
    filePath: String,
    fileType: String,
    fileSize: Number,
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  // Follow-up information
  followUp: {
    required: {
      type: Boolean,
      default: false
    },
    scheduledDate: Date,
    notes: String,
    completed: {
      type: Boolean,
      default: false
    }
  },
  
  // Emergency information
  isEmergency: {
    type: Boolean,
    default: false
  },
  
  // Privacy settings
  isPrivate: {
    type: Boolean,
    default: false
  },
  
  // Sharing permissions
  shareWith: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    }
  }],
  
  // Record status
  status: {
    type: String,
    enum: ['active', 'archived', 'deleted'],
    default: 'active'
  },
  
  // Verification
  verified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  verifiedAt: Date,
  
  // Tags for better organization
  tags: [String],
  
  // Notes
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
  
}, {
  timestamps: true
});

// Indexes for better performance
healthRecordSchema.index({ patientId: 1, recordDate: -1 });
healthRecordSchema.index({ recordType: 1 });
healthRecordSchema.index({ recordDate: -1 });
healthRecordSchema.index({ status: 1 });

// Virtual for BMI calculation
healthRecordSchema.virtual('bmi').get(function() {
  if (this.medicalData?.vitalSigns?.weight?.value && this.medicalData?.vitalSigns?.height?.value) {
    const weight = this.medicalData.vitalSigns.weight.value;
    const height = this.medicalData.vitalSigns.height.value / 100; // Convert cm to m
    return (weight / (height * height)).toFixed(2);
  }
  return null;
});

// Pre-save middleware to update tags based on record type
healthRecordSchema.pre('save', function(next) {
  if (this.isModified('recordType') || this.isNew) {
    if (!this.tags) {
      this.tags = [];
    }
    if (!this.tags.includes(this.recordType)) {
      this.tags.push(this.recordType);
    }
  }
  next();
});

// Instance method to check if record is shared with user
healthRecordSchema.methods.isSharedWith = function(userId) {
  return this.shareWith.some(share => 
    share.userId.toString() === userId.toString() && 
    share.permission
  );
};

// Static method to get records by date range
healthRecordSchema.statics.getRecordsByDateRange = function(patientId, startDate, endDate) {
  return this.find({
    patientId,
    recordDate: { $gte: startDate, $lte: endDate },
    status: 'active'
  }).sort({ recordDate: -1 });
};

// Ensure virtual fields are serialized
healthRecordSchema.set('toJSON', { virtuals: true });
healthRecordSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('HealthRecord', healthRecordSchema);
