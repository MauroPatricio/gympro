const mongoose = require('mongoose');

const checkInSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    gymId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gym',
        required: true
    },

    // Check-in Details
    checkInTime: {
        type: Date,
        default: Date.now,
        required: true
    },
    checkOutTime: Date,

    method: {
        type: String,
        enum: ['qr_code', 'manual', 'card', 'biometric'],
        default: 'qr_code'
    },

    // Location (optional GPS verification)
    location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            default: undefined
        }
    },

    // Verification
    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' // Receptionist who verified
    },

    // Status
    status: {
        type: String,
        enum: ['active', 'completed', 'cancelled'],
        default: 'active'
    },

    // Duration
    duration: Number, // minutes, calculated on check-out

    notes: String,

    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: false
});

// Indexes
checkInSchema.index({ userId: 1, checkInTime: -1 });
checkInSchema.index({ gymId: 1, checkInTime: -1 });
checkInSchema.index({ location: '2dsphere' });

// Calculate duration when checking out
checkInSchema.pre('save', function (next) {
    if (this.checkOutTime && this.checkInTime) {
        const diffMs = this.checkOutTime - this.checkInTime;
        this.duration = Math.round(diffMs / 60000); // convert to minutes
    }
    next();
});

module.exports = mongoose.model('CheckIn', checkInSchema);
