const mongoose = require('mongoose');

const gymSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Gym name is required'],
        trim: true
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    logo: {
        type: String,
        default: null
    },
    description: {
        type: String
    },

    // Contact Information
    contact: {
        email: {
            type: String,
            required: true,
            lowercase: true
        },
        phone: {
            type: String,
            required: true
        },
        whatsapp: String,
        website: String
    },

    // Address
    address: {
        street: String,
        city: {
            type: String,
            required: true
        },
        province: {
            type: String,
            required: true
        },
        country: {
            type: String,
            default: 'Mozambique'
        },
        postalCode: String,
        coordinates: {
            lat: Number,
            lng: Number
        }
    },

    // Operating Hours
    operatingHours: [{
        day: {
            type: String,
            enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        },
        openTime: String, // Format: "06:00"
        closeTime: String,
        isClosed: {
            type: Boolean,
            default: false
        }
    }],

    // Facilities & Amenities
    facilities: [{
        type: String,
        enum: [
            'cardio_area', 'weight_training', 'functional_training', 'crossfit',
            'yoga_studio', 'pilates', 'spinning', 'swimming_pool', 'sauna',
            'steam_room', 'locker_rooms', 'showers', 'parking', 'cafe',
            'pro_shop', 'personal_training', 'group_classes', 'other'
        ]
    }],

    // Subscription Settings
    subscriptionSettings: {
        trialDurationDays: {
            type: Number,
            default: 30
        },
        monthlyPrice: {
            type: Number,
            default: 10000, // 10,000 MZN
            required: true
        },
        currency: {
            type: String,
            default: 'MZN'
        },
        paymentReminderDays: {
            type: Number,
            default: 3
        },
        gracePeriodDays: {
            type: Number,
            default: 5
        },
        acceptedPaymentMethods: [{
            type: String,
            enum: ['mpesa', 'emola', 'bank_transfer', 'cash', 'card']
        }]
    },

    // Capacity & Limits
    capacity: {
        maxMembers: Number,
        currentMembers: {
            type: Number,
            default: 0
        }
    },

    // Owner/Admin
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // Subscription to GymPro+ Platform
    platformSubscription: {
        plan: {
            type: String,
            enum: ['starter', 'professional', 'enterprise', 'trial'],
            default: 'trial'
        },
        status: {
            type: String,
            enum: ['trial', 'active', 'suspended', 'expired', 'cancelled'],
            default: 'trial'
        },
        trialEndsAt: {
            type: Date,
            default: function () {
                const date = new Date();
                date.setDate(date.getDate() + 30);
                return date;
            }
        },
        currentPeriodStart: Date,
        currentPeriodEnd: Date,
        autoRenew: {
            type: Boolean,
            default: true
        }
    },

    // Settings
    settings: {
        allowOnlineBooking: {
            type: Boolean,
            default: true
        },
        requireCheckIn: {
            type: Boolean,
            default: true
        },
        sendAutomatedReminders: {
            type: Boolean,
            default: true
        },
        enableAI: {
            type: Boolean,
            default: true
        },
        branding: {
            primaryColor: { type: String, default: '#1e3a8a' }, // Navy
            secondaryColor: { type: String, default: '#3b82f6' }, // Tech Blue
            accentColor: { type: String, default: '#10b981' }, // Success Green
            fontFamily: { type: String, default: 'Inter' }
        },
        language: {
            type: String,
            default: 'pt'
        },
        timezone: {
            type: String,
            default: 'Africa/Maputo'
        }
    },

    // Status
    status: {
        type: String,
        enum: ['active', 'inactive', 'suspended'],
        default: 'active'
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
gymSchema.index({ slug: 1 });
gymSchema.index({ ownerId: 1 });
gymSchema.index({ 'address.city': 1 });

// Generate slug before saving
gymSchema.pre('save', function (next) {
    if (this.isModified('name') && !this.slug) {
        this.slug = this.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
    }
    next();
});

module.exports = mongoose.model('Gym', gymSchema);
