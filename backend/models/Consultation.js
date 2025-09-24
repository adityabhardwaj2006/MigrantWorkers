const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema({
  // Patient reference
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Patient ID is required']
  },
  
  // Doctor reference
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Doctor ID is required']
  },
  
  // Appointment reference (if consultation is from appointment)
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  
  // Consultation details
  consultationDate: {
    type: Date,
    required: [true, 'Consultation date is required'],
    default: Date.now
  },
  
  consultationType: {
    type: String,
    enum: [
      'initial_consultation',
      'follow_up',
      'emergency_consultation',
      'video_consultation',
      'phone_consultation',
      'second_opinion',
      'specialist_referral'
    ],
    required: [true, 'Consultation type is required'],
    default: 'initial_consultation'
  },
  
  // Consultation status
  status: {
    type: String,
    enum: ['in_progress', 'completed', 'cancelled', 'rescheduled'],
    default: 'in_progress'
  },
  
  // Chief complaint
  chiefComplaint: {
    type: String,
    required: [true, 'Chief complaint is required'],
    trim: true,
    maxlength: [500, 'Chief complaint cannot exceed 500 characters']
  },
  
  // History of present illness
  historyOfPresentIllness: {
    type: String,
    trim: true,
    maxlength: [2000, 'History cannot exceed 2000 characters']
  },
  
  // Past medical history
  pastMedicalHistory: {
    type: String,
    trim: true,
    maxlength: [1000, 'Past medical history cannot exceed 1000 characters']
  },
  
  // Family history
  familyHistory: {
    type: String,
    trim: true,
    maxlength: [1000, 'Family history cannot exceed 1000 characters']
  },
  
  // Social history
  socialHistory: {
    smoking: {
      status: { type: String, enum: ['never', 'former', 'current'], default: 'never' },
      packYears: Number,
      quitDate: Date
    },
    alcohol: {
      status: { type: String, enum: ['never', 'former', 'current'], default: 'never' },
      frequency: String,
      quantity: String
    },
    occupation: String,
    lifestyle: String
  },
  
  // Physical examination
  physicalExamination: {
    generalAppearance: String,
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
      respiratoryRate: {
        value: Number,
        unit: { type: String, default: '/min' }
      },
      oxygenSaturation: {
        value: Number,
        unit: { type: String, default: '%' }
      }
    },
    cardiovascular: String,
    respiratory: String,
    gastrointestinal: String,
    neurological: String,
    musculoskeletal: String,
    dermatological: String,
    other: String
  },
  
  // Assessment and diagnosis
  assessment: {
    primaryDiagnosis: {
      condition: {
        type: String,
        required: [true, 'Primary diagnosis is required'],
        trim: true
      },
      icdCode: String,
      severity: { type: String, enum: ['mild', 'moderate', 'severe'] },
      notes: String
    },
    secondaryDiagnoses: [{
      condition: String,
      icdCode: String,
      severity: { type: String, enum: ['mild', 'moderate', 'severe'] },
      notes: String
    }],
    differentialDiagnoses: [String]
  },
  
  // Treatment plan
  treatmentPlan: {
    medications: [{
      name: {
        type: String,
        required: true,
        trim: true
      },
      dosage: {
        type: String,
        required: true,
        trim: true
      },
      frequency: {
        type: String,
        required: true,
        trim: true
      },
      duration: {
        type: String,
        required: true,
        trim: true
      },
      instructions: String,
      genericName: String,
      contraindications: [String],
      sideEffects: [String]
    }],
    procedures: [{
      name: String,
      description: String,
      scheduledDate: Date,
      status: { type: String, enum: ['scheduled', 'completed', 'cancelled'] }
    }],
    lifestyleModifications: [String],
    followUpInstructions: String,
    precautions: [String]
  },
  
  // Investigations ordered
  investigations: [{
    type: {
      type: String,
      enum: ['laboratory', 'imaging', 'biopsy', 'endoscopy', 'other'],
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: String,
    urgency: { type: String, enum: ['routine', 'urgent', 'stat'], default: 'routine' },
    scheduledDate: Date,
    status: { type: String, enum: ['ordered', 'scheduled', 'completed', 'cancelled'], default: 'ordered' },
    results: String,
    interpretation: String
  }],
  
  // Referrals
  referrals: [{
    specialty: {
      type: String,
      required: true,
      trim: true
    },
    reason: {
      type: String,
      required: true,
      trim: true
    },
    urgency: { type: String, enum: ['routine', 'urgent'], default: 'routine' },
    referredTo: String,
    referralDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['pending', 'accepted', 'completed'], default: 'pending' }
  }],
  
  // Patient education
  patientEducation: {
    conditionExplanation: String,
    treatmentExplanation: String,
    selfCareInstructions: [String],
    warningSigns: [String],
    whenToSeekHelp: String,
    resources: [String]
  },
  
  // Follow-up plan
  followUpPlan: {
    required: {
      type: Boolean,
      default: true
    },
    scheduledDate: Date,
    type: {
      type: String,
      enum: ['in_person', 'video_call', 'phone_call'],
      default: 'in_person'
    },
    reason: String,
    completed: {
      type: Boolean,
      default: false
    },
    notes: String
  },
  
  // Consultation notes
  notes: {
    doctorNotes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Doctor notes cannot exceed 2000 characters']
    },
    patientNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Patient notes cannot exceed 1000 characters']
    }
  },
  
  // Attachments
  attachments: [{
    fileName: String,
    filePath: String,
    fileType: String,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    uploadedAt: { type: Date, default: Date.now },
    description: String
  }],
  
  // Consultation duration
  duration: {
    type: Number, // Duration in minutes
    min: 5,
    max: 180
  },
  
  // Quality indicators
  qualityIndicators: {
    patientSatisfaction: {
      rating: { type: Number, min: 1, max: 5 },
      feedback: String,
      ratedAt: Date
    },
    followUpCompleted: { type: Boolean, default: false },
    medicationCompliance: { type: String, enum: ['excellent', 'good', 'fair', 'poor'] }
  },
  
  // Privacy and sharing
  isPrivate: {
    type: Boolean,
    default: false
  },
  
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
  
  // Tags for better organization
  tags: [String]
  
}, {
  timestamps: true
});

// Indexes for better performance
consultationSchema.index({ patientId: 1, consultationDate: -1 });
consultationSchema.index({ doctorId: 1, consultationDate: -1 });
consultationSchema.index({ appointmentId: 1 });
consultationSchema.index({ consultationType: 1 });
consultationSchema.index({ status: 1 });

// Virtual for consultation summary
consultationSchema.virtual('summary').get(function() {
  return {
    date: this.consultationDate,
    type: this.consultationType,
    chiefComplaint: this.chiefComplaint,
    primaryDiagnosis: this.assessment?.primaryDiagnosis?.condition,
    status: this.status
  };
});

// Pre-save middleware to update tags
consultationSchema.pre('save', function(next) {
  if (this.isModified('consultationType') || this.isModified('status') || this.isNew) {
    if (!this.tags) {
      this.tags = [];
    }
    
    // Clear existing type and status tags
    this.tags = this.tags.filter(tag => 
      !['initial_consultation', 'follow_up', 'emergency_consultation', 'video_consultation',
        'in_progress', 'completed', 'cancelled', 'rescheduled'].includes(tag)
    );
    
    // Add new tags
    if (this.consultationType && !this.tags.includes(this.consultationType)) {
      this.tags.push(this.consultationType);
    }
    if (this.status && !this.tags.includes(this.status)) {
      this.tags.push(this.status);
    }
  }
  next();
});

// Instance method to check if user can access consultation
consultationSchema.methods.canAccess = function(userId) {
  return this.patientId.toString() === userId.toString() || 
         this.doctorId.toString() === userId.toString();
};

// Instance method to check if consultation is completed
consultationSchema.methods.isCompleted = function() {
  return this.status === 'completed';
};

// Static method to get consultations by date range
consultationSchema.statics.getConsultationsByDateRange = function(userId, userType, startDate, endDate) {
  const query = {
    consultationDate: { $gte: startDate, $lte: endDate }
  };
  
  if (userType === 'doctor') {
    query.doctorId = userId;
  } else {
    query.patientId = userId;
  }
  
  return this.find(query).sort({ consultationDate: -1 });
};

// Ensure virtual fields are serialized
consultationSchema.set('toJSON', { virtuals: true });
consultationSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Consultation', consultationSchema);
