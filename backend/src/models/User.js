const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false
    },
    role: {
        type: String,
        enum: ['admin', 'owner', 'manager', 'instructor', 'receptionist', 'member'],
        default: 'member'
    },
    gymId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gym',
        required: function () {
            // Admin and Owner don't need a specific gymId as they manage the platform/multiple gyms
            return !['admin', 'owner'].includes(this.role);
        }
    },

    // Profile Information
    profile: {
        firstName: {
            type: String,
            required: [true, 'First name is required'],
            trim: true
        },
        lastName: {
            type: String,
            required: [true, 'Last name is required'],
            trim: true
        },
        phone: {
            type: String,
            trim: true
        },
        photo: {
            type: String,
            default: null
        },
        dateOfBirth: {
            type: Date
        },
        gender: {
            type: String,
            enum: ['male', 'female', 'other'],
            default: 'other'
        },
        address: {
            street: String,
            city: String,
            province: String,
            country: { type: String, default: 'Mozambique' }
        }
    },

    // Member-specific data
    memberData: {
        membershipId: {
            type: String,
            unique: true,
            sparse: true
        },
        qrCode: {
            type: String
        },
        emergencyContact: {
            name: String,
            phone: String,
            relationship: String
        },
        healthInfo: {
            medicalConditions: [String],
            allergies: [String],
            medications: [String],
            injuries: [String]
        },
        goals: {
            type: [String],
            enum: ['weight_loss', 'muscle_gain', 'endurance', 'strength', 'flexibility', 'health', 'other']
        },
        memberSince: {
            type: Date,
            default: Date.now
        }
    },

    // Instructor-specific data
    instructorData: {
        specializations: [String],
        certifications: [{
            name: String,
            issuer: String,
            dateObtained: Date,
            expiryDate: Date
        }],
        bio: String,
        hourlyRate: Number
    },

    // Account status
    status: {
        type: String,
        enum: ['active', 'suspended', 'blocked', 'trial', 'cancelled'],
        default: 'active'
    },

    isEmailVerified: {
        type: Boolean,
        default: false
    },

    lastLogin: {
        type: Date
    },

    // Metadata
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ gymId: 1, role: 1 });
userSchema.index({ 'memberData.membershipId': 1 });

// Virtual for full name
userSchema.virtual('profile.fullName').get(function () {
    return `${this.profile.firstName} ${this.profile.lastName}`;
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();

    try {
        const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS) || 12);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error('Error comparing passwords');
    }
};

// Method to get public profile (exclude sensitive data)
userSchema.methods.toPublicJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    delete obj.__v;
    return obj;
};

module.exports = mongoose.model('User', userSchema);
