const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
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

    // Subscription Details
    planType: {
        type: String,
        enum: ['trial', 'monthly', 'quarterly', 'annual', 'custom'],
        default: 'monthly'
    },

    status: {
        type: String,
        enum: ['active', 'expiring', 'expired', 'pending', 'suspended', 'cancelled', 'trial'],
        default: 'pending'
    },

    // Trial Information
    trialEndsAt: {
        type: Date,
        default: function () {
            const date = new Date();
            date.setDate(date.getDate() + (process.env.TRIAL_DURATION_DAYS || 30));
            return date;
        }
    },
    trialUsed: {
        type: Boolean,
        default: false
    },

    // Billing Period
    currentPeriodStart: {
        type: Date,
        default: Date.now
    },
    currentPeriodEnd: {
        type: Date,
        default: function () {
            const date = new Date();
            date.setMonth(date.getMonth() + 1);
            return date;
        }
    },

    // Pricing
    amount: {
        type: Number,
        required: true,
        default: function () {
            return parseInt(process.env.SUBSCRIPTION_PRICE_MZN) || 10000;
        }
    },
    currency: {
        type: String,
        default: 'MZN'
    },

    // Payment Settings
    paymentMethod: {
        type: String,
        enum: ['mpesa', 'emola', 'bank_transfer', 'cash', 'card', 'none'],
        default: 'none'
    },
    autoRenew: {
        type: Boolean,
        default: true
    },

    // Suspension/Cancellation
    suspendedAt: Date,
    suspendedReason: {
        type: String,
        enum: ['non_payment', 'user_request', 'violation', 'admin_action', 'other']
    },
    cancelledAt: Date,
    cancellationReason: String,

    // Next payment
    nextPaymentDate: Date,
    nextPaymentAmount: Number,

    // Payment reminders
    lastReminderSent: Date,
    reminderCount: {
        type: Number,
        default: 0
    },

    // Metadata
    notes: String,
    startedAt: {
        type: Date,
        default: Date.now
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
subscriptionSchema.index({ userId: 1, gymId: 1 });
subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ nextPaymentDate: 1 });
subscriptionSchema.index({ currentPeriodEnd: 1 });

// Check if subscription is active
subscriptionSchema.methods.isActive = function () {
    return ['trial', 'active', 'expiring'].includes(this.status) &&
        new Date() <= this.currentPeriodEnd;
};

// Check if in trial period
subscriptionSchema.methods.isInTrial = function () {
    return this.status === 'trial' && new Date() <= this.trialEndsAt;
};

// Check if payment is overdue
subscriptionSchema.methods.isOverdue = function () {
    return this.nextPaymentDate && new Date() > this.nextPaymentDate;
};

// Calculate days until expiry
subscriptionSchema.methods.daysUntilExpiry = function () {
    const now = new Date();
    const expiry = this.currentPeriodEnd;
    const diffTime = expiry - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

module.exports = mongoose.model('Subscription', subscriptionSchema);
