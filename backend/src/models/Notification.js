const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    gymId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gym'
    },

    // Notification Details
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },

    type: {
        type: String,
        enum: [
            'workout_reminder',
            'payment_reminder',
            'payment_overdue',
            'subscription_expiring',
            'subscription_renewed',
            'workout_assigned',
            'achievement',
            'promotion',
            'event',
            'system',
            'other'
        ],
        required: true
    },

    // Priority
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },

    // Channels
    channels: [{
        type: String,
        enum: ['push', 'email', 'sms', 'in_app']
    }],

    // Status
    status: {
        type: String,
        enum: ['pending', 'sent', 'delivered', 'read', 'failed'],
        default: 'pending'
    },

    isRead: {
        type: Boolean,
        default: false
    },
    readAt: Date,

    // Delivery tracking
    sentAt: Date,
    deliveredAt: Date,
    failedReason: String,

    // Action
    actionUrl: String,
    actionLabel: String,

    // Metadata
    metadata: mongoose.Schema.Types.Mixed,

    // Scheduling
    scheduledFor: Date,

    // Auto-delete
    expiresAt: Date,

    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: false
});

// Indexes
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ status: 1, scheduledFor: 1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index

module.exports = mongoose.model('Notification', notificationSchema);
