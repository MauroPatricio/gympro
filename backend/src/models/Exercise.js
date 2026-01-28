const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    gymId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gym',
        required: true
    },

    // Exercise Details
    category: {
        type: String,
        enum: [
            'cardio', 'strength', 'flexibility', 'balance',
            'chest', 'back', 'shoulders', 'arms', 'legs',
            'abs', 'fullbody', 'other'
        ],
        required: true
    },

    muscleGroups: [{
        type: String,
        enum: [
            'chest', 'back', 'shoulders', 'biceps', 'triceps',
            'forearms', 'abs', 'obliques', 'quads', 'hamstrings',
            'calves', 'glutes', 'traps', 'lats', 'other'
        ]
    }],

    equipment: [{
        type: String,
        enum: [
            'barbell', 'dumbbell', 'kettlebell', 'machine',
            'cable', 'bodyweight', 'resistance_band', 'medicine_ball',
            'trx', 'bosu', 'stability_ball', 'other', 'none'
        ]
    }],

    difficulty: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'beginner'
    },

    // Media
    videoUrl: String,
    thumbnailUrl: String,
    images: [String],

    // Instructions
    description: String,
    instructions: [String],
    tips: [String],
    commonMistakes: [String],

    // Metadata
    isPublic: {
        type: Boolean,
        default: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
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
exerciseSchema.index({ gymId: 1, category: 1 });
exerciseSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Exercise', exerciseSchema);
