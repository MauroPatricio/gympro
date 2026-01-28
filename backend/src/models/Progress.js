const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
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

    // Date of measurement
    date: {
        type: Date,
        default: Date.now,
        required: true
    },

    // Body Measurements
    weight: Number, // kg
    height: Number, // cm
    bodyFat: Number, // percentage
    muscleMass: Number, // kg
    bmi: Number,

    // Body Part Measurements (in cm)
    measurements: {
        neck: Number,
        chest: Number,
        waist: Number,
        hips: Number,
        biceps: {
            left: Number,
            right: Number
        },
        forearms: {
            left: Number,
            right: Number
        },
        thighs: {
            left: Number,
            right: Number
        },
        calves: {
            left: Number,
            right: Number
        }
    },

    // Performance Metrics
    performance: {
        benchPress: Number, // max weight in kg
        squat: Number,
        deadlift: Number,
        pullUps: Number, // max reps
        pushUps: Number,
        plankTime: Number, // seconds
        runTime5k: Number, // minutes
        other: [{
            exercise: String,
            value: Number,
            unit: String
        }]
    },

    // Photos
    photos: [{
        url: String,
        view: {
            type: String,
            enum: ['front', 'back', 'left', 'right', 'other']
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],

    // Notes
    notes: String,
    mood: {
        type: String,
        enum: ['excellent', 'good', 'okay', 'tired', 'exhausted']
    },
    energyLevel: {
        type: Number,
        min: 1,
        max: 10
    },

    // Metadata
    recordedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' // Could be self or instructor
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: false
});

// Indexes
progressSchema.index({ userId: 1, date: -1 });
progressSchema.index({ gymId: 1 });

// Calculate BMI if weight and height are provided
progressSchema.pre('save', function (next) {
    if (this.weight && this.height && !this.bmi) {
        const heightInMeters = this.height / 100;
        this.bmi = parseFloat((this.weight / (heightInMeters * heightInMeters)).toFixed(2));
    }
    next();
});

module.exports = mongoose.model('Progress', progressSchema);
