const mongoose = require('mongoose');

const planSchema = new mongoose.Schema({
    gymId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gym',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Plan name is required'],
        trim: true
    },
    description: {
        type: String
    },
    price: {
        type: Number,
        required: [true, 'Price is required'],
        min: 0
    },
    currency: {
        type: String,
        default: 'MZN'
    },
    duration: {
        type: String,
        enum: ['monthly', 'quarterly', 'semiannual', 'annual', 'custom'],
        default: 'monthly'
    },
    durationDays: {
        type: Number,
        default: 30
    },
    features: [{
        type: String
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Indexes
planSchema.index({ gymId: 1, isActive: 1 });

module.exports = mongoose.model('Plan', planSchema);
