const NutritionPlan = require('../models/NutritionPlan');

exports.createNutritionPlan = async (req, res) => {
    try {
        if (!['admin', 'manager', 'instructor'].includes(req.user.role)) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const plan = new NutritionPlan({
            ...req.body,
            createdBy: req.userId,
            gymId: req.gymId
        });

        await plan.save();

        res.status(201).json({
            success: true,
            message: 'Nutrition plan created',
            data: plan
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getNutritionPlans = async (req, res) => {
    try {
        const { userId, page = 1, limit = 20 } = req.query;
        const query = { gymId: req.gymId };

        if (req.user.role === 'member') {
            query.userId = req.userId;
        } else if (userId) {
            query.userId = userId;
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [plans, total] = await Promise.all([
            NutritionPlan.find(query)
                .populate('userId', 'profile.firstName profile.lastName')
                .populate('createdBy', 'profile.firstName profile.lastName')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            NutritionPlan.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: plans,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getNutritionPlan = async (req, res) => {
    try {
        const plan = await NutritionPlan.findById(req.params.id)
            .populate('userId', 'profile.firstName profile.lastName');

        if (!plan) {
            return res.status(404).json({ success: false, message: 'Plan not found' });
        }

        if (req.user.role === 'member' && plan.userId._id.toString() !== req.userId.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        res.json({ success: true, data: plan });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.updateNutritionPlan = async (req, res) => {
    try {
        if (!['admin', 'manager', 'instructor'].includes(req.user.role)) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const plan = await NutritionPlan.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

        res.json({ success: true, message: 'Plan updated', data: plan });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.deleteNutritionPlan = async (req, res) => {
    try {
        if (!['admin', 'manager', 'instructor'].includes(req.user.role)) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        await NutritionPlan.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Plan deleted' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
