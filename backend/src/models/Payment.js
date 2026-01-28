const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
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
    subscriptionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subscription',
        required: true
    },

    // Payment Details
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'MZN'
    },

    // Payment Method
    method: {
        type: String,
        enum: ['mpesa', 'emola', 'bank_transfer', 'cash', 'card'],
        required: true
    },

    // Status
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded'],
        default: 'pending'
    },

    // Transaction Information
    transactionId: {
        type: String,
        unique: true,
        sparse: true
    },
    externalReference: String, // Reference from payment gateway

    // M-Pesa specific
    mpesaData: {
        conversationId: String,
        transactionReference: String,
        phoneNumber: String
    },

    // e-Mola specific
    emolaData: {
        orderId: String,
        reference: String
    },

    // Payment for period
    periodStart: Date,
    periodEnd: Date,

    // Receipt & Invoice
    invoiceUrl: String,
    receiptUrl: String,
    invoiceNumber: {
        type: String,
        unique: true,
        sparse: true
    },

    // Metadata
    description: String,
    metadata: mongoose.Schema.Types.Mixed,

    // Processing
    processedAt: Date,
    failureReason: String,
    retryCount: {
        type: Number,
        default: 0
    },

    // Refund
    refundedAt: Date,
    refundReason: String,
    refundAmount: Number,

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
paymentSchema.index({ userId: 1 });
paymentSchema.index({ subscriptionId: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ createdAt: -1 });

// Generate invoice number before saving
paymentSchema.pre('save', async function (next) {
    if (this.isNew && !this.invoiceNumber) {
        const count = await this.constructor.countDocuments();
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        this.invoiceNumber = `INV-${year}${month}-${String(count + 1).padStart(6, '0')}`;
    }
    next();
});

module.exports = mongoose.model('Payment', paymentSchema);
