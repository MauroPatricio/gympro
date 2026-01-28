const Workout = require('../models/Workout');
const User = require('../models/User');

// Create a new workout assignment
exports.createWorkout = async (req, res) => {
    try {
        // Instructors/Admins assign to others, Members can assign to self (if allowed)
        // For now, assuming Instructors assign to Members

        if (!['admin', 'manager', 'instructor'].includes(req.user.role)) {
            // If member, force userId to be self
            req.body.userId = req.userId;
        }

        const workout = new Workout({
            ...req.body,
            gymId: req.gymId || req.body.gymId,
            instructorId: req.user.role === 'member' ? null : req.userId
        });

        await workout.save();

        // Send notification (Socket.IO)
        if (req.body.userId !== req.userId) {
            const io = req.app.get('io');
            io.to(`user_${req.body.userId}`).emit('notification', {
                title: 'New Workout Assigned',
                message: `You have a new workout: ${workout.name}`,
                type: 'workout_assigned',
                data: { workoutId: workout._id }
            });
        }

        res.status(201).json({
            success: true,
            message: 'Workout created successfully',
            data: workout
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating workout',
            error: error.message
        });
    }
};

// Get workouts (with filters)
exports.getWorkouts = async (req, res) => {
    try {
        const { userId, status, fromDate, toDate, page = 1, limit = 20 } = req.query;

        const query = { gymId: req.gymId };

        // Role-based access
        if (req.user.role === 'member') {
            query.userId = req.userId;
        } else if (userId) {
            query.userId = userId;
        }

        if (status) query.status = status;

        if (fromDate || toDate) {
            query.scheduledFor = {};
            if (fromDate) query.scheduledFor.$gte = new Date(fromDate);
            if (toDate) query.scheduledFor.$lte = new Date(toDate);
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [workouts, total] = await Promise.all([
            Workout.find(query)
                .populate('instructorId', 'profile.firstName profile.lastName')
                .populate('userId', 'profile.firstName profile.lastName')
                .populate('exercises.exerciseId', 'name category videoUrl')
                .sort({ scheduledFor: 1, createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Workout.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: workouts,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching workouts',
            error: error.message
        });
    }
};

exports.getWorkout = async (req, res) => {
    try {
        const workout = await Workout.findById(req.params.id)
            .populate('instructorId', 'profile.firstName profile.lastName')
            .populate('exercises.exerciseId');

        if (!workout) {
            return res.status(404).json({
                success: false,
                message: 'Workout not found'
            });
        }

        // Access check
        if (req.user.role === 'member' && workout.userId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        res.json({
            success: true,
            data: workout
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching workout',
            error: error.message
        });
    }
};

// Update workout details (instructor/admin)
exports.updateWorkout = async (req, res) => {
    try {
        if (!['admin', 'manager', 'instructor'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to edit workouts'
            });
        }

        const workout = await Workout.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!workout) {
            return res.status(404).json({
                success: false,
                message: 'Workout not found'
            });
        }

        res.json({
            success: true,
            message: 'Workout updated successfully',
            data: workout
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating workout',
            error: error.message
        });
    }
};

// Log workout progress (Member)
exports.logWorkoutProgress = async (req, res) => {
    try {
        const { exercises, completed, duration, feedback } = req.body;

        // Find workout
        const workout = await Workout.findById(req.params.id);

        if (!workout) {
            return res.status(404).json({
                success: false,
                message: 'Workout not found'
            });
        }

        if (workout.userId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Update exercises progress
        if (exercises && Array.isArray(exercises)) {
            exercises.forEach(progress => {
                const exerciseIndex = workout.exercises.findIndex(
                    e => e.exerciseId.toString() === progress.exerciseId
                );

                if (exerciseIndex !== -1) {
                    workout.exercises[exerciseIndex].completed = progress.completed;
                    workout.exercises[exerciseIndex].actualSets = progress.sets;
                    workout.exercises[exerciseIndex].actualReps = progress.reps;
                    workout.exercises[exerciseIndex].actualWeight = progress.weight;
                }
            });
        }

        if (completed) {
            workout.status = 'completed';
            workout.completedAt = new Date();
        } else {
            workout.status = 'in_progress';
        }

        if (duration) workout.actualDuration = duration;

        if (feedback) {
            workout.memberFeedback = {
                ...feedback,
                completedAt: new Date()
            };
        }

        await workout.save();

        res.json({
            success: true,
            message: 'Workout progress logged',
            data: workout
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error logging progress',
            error: error.message
        });
    }
};

exports.deleteWorkout = async (req, res) => {
    try {
        if (!['admin', 'manager', 'instructor'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        await Workout.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Workout deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting workout',
            error: error.message
        });
    }
};
