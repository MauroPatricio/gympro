const Plan = require('../models/Plan');

/**
 * Create a new plan
 */
const createPlan = async (req, res) => {
    try {
        const { name, price, duration, durationDays, features, description } = req.body;
        const gymId = req.gymId;

        if (!gymId) {
            return res.status(400).json({
                success: false,
                message: 'Gym context is required'
            });
        }

        const plan = new Plan({
            gymId,
            name,
            price,
            duration,
            durationDays,
            features,
            description
        });

        await plan.save();

        res.status(201).json({
            success: true,
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating plan',
            error: error.message
        });
    }
};

/**
 * Get all plans for a gym
 */
const getPlans = async (req, res) => {
    try {
        const gymId = req.gymId || req.query.gymId;

        if (!gymId && req.userRole !== 'admin') {
            return res.status(400).json({
                success: false,
                message: 'Gym context is required'
            });
        }

        const query = gymId ? { gymId } : {};
        if (req.userRole !== 'admin' && req.userRole !== 'owner' && req.userRole !== 'manager') {
            query.isActive = true;
        }

        const plans = await Plan.find(query).sort({ price: 1 });

        res.json({
            success: true,
            data: plans
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching plans',
            error: error.message
        });
    }
};

/**
 * Update a plan
 */
const updatePlan = async (req, res) => {
    try {
        const { id } = req.params;
        const plan = await Plan.findById(id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Plan not found'
            });
        }

        // Check permission (only gym owner/manager or platform admin)
        const isOwner = plan.gymId.toString() === req.gymId?.toString();
        const isAdmin = req.userRole === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        Object.assign(plan, req.body);
        plan.updatedAt = Date.now();
        await plan.save();

        res.json({
            success: true,
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating plan',
            error: error.message
        });
    }
};

/**
 * Delete a plan (soft delete by setting isActive to false)
 */
const deletePlan = async (req, res) => {
    try {
        const { id } = req.params;
        const plan = await Plan.findById(id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Plan not found'
            });
        }

        // Check permission
        const isOwner = plan.gymId.toString() === req.gymId?.toString();
        const isAdmin = req.userRole === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        plan.isActive = false;
        await plan.save();

        res.json({
            success: true,
            message: 'Plan deactivated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting plan',
            error: error.message
        });
    }
};

module.exports = {
    createPlan,
    getPlans,
    updatePlan,
    deletePlan
};
