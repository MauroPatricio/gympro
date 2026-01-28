const mongoose = require('mongoose');

const nutritionPlanSchema = new mongoose.Schema({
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
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' // Instructor or nutritionist
    },

    // Plan Details
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: String,

    goal: {
        type: String,
        enum: ['weight_loss', 'muscle_gain', 'maintenance', 'performance', 'health'],
        required: true
    },

    // Nutrition Targets
    dailyTargets: {
        calories: {
            type: Number,
            required: true
        },
        protein: Number, // grams
        carbs: Number,
        fats: Number,
        fiber: Number,
        water: Number // liters
    },

    // Meal Plan
    meals: [{
        type: {
            type: String,
            enum: ['breakfast', 'morning_snack', 'lunch', 'afternoon_snack', 'dinner', 'evening_snack', 'other'],
            required: true
        },
        name: String,
        time: String, // e.g., "08:00"
        foods: [{
            name: {
                type: String,
                required: true
            },
            quantity: Number,
            unit: String, // g, ml, cup, tbsp, etc.
            calories: Number,
            protein: Number,
            carbs: Number,
            fats: Number,
            notes: String
        }],
        totalCalories: Number,
        notes: String
    }],

    // Schedule
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: Date,

    status: {
        type: String,
        enum: ['active', 'completed', 'paused', 'cancelled'],
        default: 'active'
    },

    // Guidelines
    guidelines: [String],
    restrictions: [String], // allergies, dietary restrictions
    supplements: [{
        name: String,
        dosage: String,
        timing: String,
        notes: String
    }],

    // Reminders
    mealReminders: {
        type: Boolean,
        default: true
    },
    hydrationReminders: {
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
nutritionPlanSchema.index({ userId: 1, status: 1 });
nutritionPlanSchema.index({ gymId: 1 });

module.exports = mongoose.model('NutritionPlan', nutritionPlanSchema);
