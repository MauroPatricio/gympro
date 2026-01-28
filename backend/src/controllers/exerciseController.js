const Exercise = require('../models/Exercise');
const Gym = require('../models/Gym');

exports.createExercise = async (req, res) => {
    try {
        // Check if user is instructor or admin
        if (!['admin', 'manager', 'instructor'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to create exercises'
            });
        }

        const { name, category, muscleGroups, equipment, difficulty, description, instructions, videoUrl } = req.body;

        const exercise = new Exercise({
            name,
            gymId: req.gymId || req.body.gymId, // Admins might provide gymId
            category,
            muscleGroups,
            equipment,
            difficulty,
            description,
            instructions,
            videoUrl,
            createdBy: req.userId
        });

        await exercise.save();

        res.status(201).json({
            success: true,
            message: 'Exercise created successfully',
            data: exercise
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating exercise',
            error: error.message
        });
    }
};

exports.getExercises = async (req, res) => {
    try {
        const { category, muscleGroup, difficulty, search, page = 1, limit = 20 } = req.query;

        const query = { gymId: req.gymId };

        if (category) query.category = category;
        if (muscleGroup) query.muscleGroups = muscleGroup;
        if (difficulty) query.difficulty = difficulty;

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [exercises, total] = await Promise.all([
            Exercise.find(query)
                .skip(skip)
                .limit(parseInt(limit))
                .sort({ name: 1 }),
            Exercise.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: exercises,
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
            message: 'Error fetching exercises',
            error: error.message
        });
    }
};

exports.getExercise = async (req, res) => {
    try {
        const exercise = await Exercise.findById(req.params.id);

        if (!exercise) {
            return res.status(404).json({
                success: false,
                message: 'Exercise not found'
            });
        }

        res.json({
            success: true,
            data: exercise
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching exercise',
            error: error.message
        });
    }
};

exports.updateExercise = async (req, res) => {
    try {
        if (!['admin', 'manager', 'instructor'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const exercise = await Exercise.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!exercise) {
            return res.status(404).json({
                success: false,
                message: 'Exercise not found'
            });
        }

        res.json({
            success: true,
            message: 'Exercise updated successfully',
            data: exercise
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating exercise',
            error: error.message
        });
    }
};

exports.deleteExercise = async (req, res) => {
    try {
        if (!['admin', 'manager'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete exercises'
            });
        }

        const exercise = await Exercise.findByIdAndDelete(req.params.id);

        if (!exercise) {
            return res.status(404).json({
                success: false,
                message: 'Exercise not found'
            });
        }

        res.json({
            success: true,
            message: 'Exercise deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting exercise',
            error: error.message
        });
    }
};
