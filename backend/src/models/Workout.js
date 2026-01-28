const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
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
    instructorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    // Workout Info
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: String,

    type: {
        type: String,
        enum: ['strength', 'cardio', 'hiit', 'flexibility', 'mixed', 'other'],
        default: 'mixed'
    },

    difficulty: {
        type: String,
        enum: ['beginner', 'intermediate', 'advanced'],
        default: 'beginner'
    },

    // Exercises in this workout
    exercises: [{
        exerciseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Exercise',
            required: true
        },
        order: {
            type: Number,
            default: 0
        },
        sets: {
            type: Number,
            default: 3
        },
        reps: {
            type: Number,
            default: 10
        },
        duration: Number, // in seconds for cardio
        weight: Number, // in kg
        restTime: {
            type: Number,
            default: 60 // seconds
        },
        notes: String,

        // Actual performance (if completed)
        completed: {
            type: Boolean,
            default: false
        },
        actualSets: Number,
        actualReps: Number,
        actualWeight: Number,
        actualDuration: Number
    }],

    // Scheduling
    scheduledFor: Date,
    completedAt: Date,

    status: {
        type: String,
        enum: ['scheduled', 'in_progress', 'completed', 'skipped', 'cancelled'],
        default: 'scheduled'
    },

    // Goals
    goals: [{
        type: String,
        enum: ['weight_loss', 'muscle_gain', 'endurance', 'strength', 'flexibility', 'other']
    }],

    // Duration
    estimatedDuration: Number, // minutes
    actualDuration: Number, // minutes

    // Feedback
    memberFeedback: {
        rating: {
            type: Number,
            min: 1,
            max: 5
        },
        difficulty: {
            type: String,
            enum: ['too_easy', 'just_right', 'too_hard']
        },
        notes: String,
        completedAt: Date
    },

    instructorNotes: String,

    // AI Suggestions
    aiGenerated: {
        type: Boolean,
        default: false
    },
    aiReason: String,

    // Recurrence (for future implementation)
    isRecurring: {
        type: Boolean,
        default: false
    },
    recurrencePattern: {
        frequency: {
            type: String,
            enum: ['daily', 'weekly', 'biweekly', 'monthly']
        },
        daysOfWeek: [Number], // 0-6, 0 = Sunday
        endDate: Date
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
workoutSchema.index({ userId: 1, status: 1 });
workoutSchema.index({ gymId: 1, scheduledFor: 1 });
workoutSchema.index({ instructorId: 1 });

// Calculate total volume (sets × reps × weight)
workoutSchema.methods.calculateVolume = function () {
    return this.exercises.reduce((total, exercise) => {
        const weight = exercise.actualWeight || exercise.weight || 0;
        const sets = exercise.actualSets || exercise.sets || 0;
        const reps = exercise.actualReps || exercise.reps || 0;
        return total + (weight * sets * reps);
    }, 0);
};

module.exports = mongoose.model('Workout', workoutSchema);
