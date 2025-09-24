const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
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
  
  // Appointment details
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required']
  },
  
  appointmentTime: {
    type: String,
    required: [true, 'Appointment time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)']
  },
  
  duration: {
    type: Number,
    default: 30, // Duration in minutes
    min: 15,
    max: 180
  },
  
  // Appointment type
  appointmentType: {
    type: String,
    enum: [
      'general_consultation',
      'follow_up',
      'emergency',
      'video_call',
      'in_person',
      'specialist_consultation',
      'vaccination',
      'lab_test',
      'other'
    ],
    required: [true, 'Appointment type is required'],
    default: 'general_consultation'
  },
  
  // Appointment status
  status: {
    type: String,
    enum: [
      'scheduled',
      'confirmed',
      'in_progress',
      'completed',
      'cancelled',
      'rescheduled',
      'no_show',
      'rejected'
    ],
    default: 'scheduled'
  },
  
  // Reason for appointment
  reason: {
    type: String,
    required: [true, 'Reason for appointment is required'],
    trim: true,
    maxlength: [500, 'Reason cannot exceed 500 characters']
  },
  
  // Symptoms or concerns
  symptoms: [{
    type: String,
    trim: true
  }],
  
  // Priority level
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  
  // Location information
  location: {
    type: {
      type: String,
      enum: ['hospital', 'clinic', 'video_call', 'home_visit'],
      required: [true, 'Location type is required']
    },
    address: {
      type: String,
      trim: true
    },
    roomNumber: {
      type: String,
      trim: true
    },
    videoLink: {
      type: String,
      trim: true
    }
  },
  
  // Healthcare facility information
  facility: {
    name: {
      type: String,
      required: [true, 'Facility name is required'],
      trim: true
    },
    address: {
      type: String,
      trim: true
    },
    phone: {
      type: String,
      match: [/^[0-9]{10}$/, 'Phone number must be 10 digits'],
      trim: true
    }
  },
  
  // Appointment notes
  notes: {
    patientNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Patient notes cannot exceed 1000 characters']
    },
    doctorNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Doctor notes cannot exceed 1000 characters']
    }
  },
  
  // Follow-up information
  followUp: {
    required: {
      type: Boolean,
      default: false
    },
    scheduledDate: Date,
    reason: String,
    completed: {
      type: Boolean,
      default: false
    }
  },
  
  // Reminder settings
  reminders: {
    sms: {
      enabled: { type: Boolean, default: true },
      sent24h: { type: Boolean, default: false },
      sent2h: { type: Boolean, default: false }
    },
    email: {
      enabled: { type: Boolean, default: true },
      sent24h: { type: Boolean, default: false },
      sent2h: { type: Boolean, default: false }
    },
    push: {
      enabled: { type: Boolean, default: true },
      sent24h: { type: Boolean, default: false },
      sent2h: { type: Boolean, default: false }
    }
  },
  
  // Cancellation information
  cancellation: {
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    cancelledAt: Date,
    reason: String,
    refundAmount: Number,
    refundStatus: {
      type: String,
      enum: ['pending', 'processed', 'failed', 'not_required'],
      default: 'not_required'
    }
  },
  
  // Rescheduling information
  rescheduling: {
    rescheduledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rescheduledAt: Date,
    originalDate: Date,
    originalTime: String,
    reason: String
  },
  
  // Prescription and treatment
  prescription: {
    prescribed: { type: Boolean, default: false },
    prescriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prescription'
    }
  },
  
  // Payment information
  payment: {
    amount: Number,
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending'
    },
    paymentMethod: String,
    transactionId: String,
    paidAt: Date
  },
  
  // Rating and feedback
  rating: {
    patientRating: {
      rating: { type: Number, min: 1, max: 5 },
      feedback: String,
      ratedAt: Date
    },
    doctorRating: {
      rating: { type: Number, min: 1, max: 5 },
      feedback: String,
      ratedAt: Date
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
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  // Tags for better organization
  tags: [String],
  
  // Privacy settings
  isPrivate: {
    type: Boolean,
    default: false
  }
  
}, {
  timestamps: true
});

// Indexes for better performance
appointmentSchema.index({ patientId: 1, appointmentDate: -1 });
appointmentSchema.index({ doctorId: 1, appointmentDate: -1 });
appointmentSchema.index({ appointmentDate: 1, appointmentTime: 1 });
appointmentSchema.index({ status: 1 });
appointmentSchema.index({ appointmentType: 1 });

// Virtual for appointment datetime
appointmentSchema.virtual('appointmentDateTime').get(function() {
  if (this.appointmentDate && this.appointmentTime) {
    const date = new Date(this.appointmentDate);
    const [hours, minutes] = this.appointmentTime.split(':');
    date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    return date;
  }
  return null;
});

// Virtual for checking if appointment is in the past
appointmentSchema.virtual('isPast').get(function() {
  const now = new Date();
  const appointmentDateTime = this.appointmentDateTime;
  return appointmentDateTime && appointmentDateTime < now;
});

// Virtual for checking if appointment is today
appointmentSchema.virtual('isToday').get(function() {
  const today = new Date();
  const appointmentDate = new Date(this.appointmentDate);
  return appointmentDate.toDateString() === today.toDateString();
});

// Pre-save middleware to update tags based on appointment type and status
appointmentSchema.pre('save', function(next) {
  if (this.isModified('appointmentType') || this.isModified('status') || this.isNew) {
    if (!this.tags) {
      this.tags = [];
    }
    
    // Clear existing type and status tags
    this.tags = this.tags.filter(tag => 
      !['general_consultation', 'follow_up', 'emergency', 'video_call', 'in_person', 
        'scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'rescheduled'].includes(tag)
    );
    
    // Add new tags
    if (this.appointmentType && !this.tags.includes(this.appointmentType)) {
      this.tags.push(this.appointmentType);
    }
    if (this.status && !this.tags.includes(this.status)) {
      this.tags.push(this.status);
    }
  }
  next();
});

// Instance method to check if user can access appointment
appointmentSchema.methods.canAccess = function(userId) {
  return this.patientId.toString() === userId.toString() || 
         this.doctorId.toString() === userId.toString();
};

// Instance method to check if appointment can be cancelled
appointmentSchema.methods.canBeCancelled = function() {
  const now = new Date();
  const appointmentDateTime = this.appointmentDateTime;
  const hoursUntilAppointment = appointmentDateTime ? 
    (appointmentDateTime - now) / (1000 * 60 * 60) : 0;
  
  return this.status === 'scheduled' || this.status === 'confirmed' &&
         hoursUntilAppointment > 2; // Can cancel if more than 2 hours before
};

// Static method to get appointments by date range
appointmentSchema.statics.getAppointmentsByDateRange = function(userId, userType, startDate, endDate) {
  const query = {
    appointmentDate: { $gte: startDate, $lte: endDate },
    status: { $in: ['scheduled', 'confirmed', 'in_progress'] }
  };
  
  if (userType === 'doctor') {
    query.doctorId = userId;
  } else {
    query.patientId = userId;
  }
  
  return this.find(query).sort({ appointmentDate: 1, appointmentTime: 1 });
};

// Ensure virtual fields are serialized
appointmentSchema.set('toJSON', { virtuals: true });
appointmentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
