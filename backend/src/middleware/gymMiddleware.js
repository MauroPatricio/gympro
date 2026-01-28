const Gym = require('../models/Gym');

/**
 * Middleware to check if the gym's platform subscription is active.
 * Blocks write operations (POST, PUT, DELETE) if the subscription is expired or suspended.
 */
const checkGymSubscription = async (req, res, next) => {
    try {
        const gymId = req.gymId || req.params.gymId || req.body.gymId;

        if (!gymId) {
            return res.status(400).json({
                success: false,
                message: 'Gym ID is required for this operation'
            });
        }

        const gym = await Gym.findById(gymId);

        if (!gym) {
            return res.status(404).json({
                success: false,
                message: 'Gym not found'
            });
        }

        const status = gym.platformSubscription?.status;
        const currentPeriodEnd = gym.platformSubscription?.currentPeriodEnd;

        // Allow system admins to bypass subscription checks
        if (req.userRole === 'admin') {
            return next();
        }

        // If subscription is suspended or cancelled
        if (['suspended', 'cancelled'].includes(status)) {
            return res.status(403).json({
                success: false,
                message: `Your gym's access is ${status}. Please contact support.`,
                code: 'SUBSCRIPTION_INACTIVE'
            });
        }

        // Check if subscription period has ended
        if (status === 'active' && currentPeriodEnd && new Date() > currentPeriodEnd) {
            // Check grace period (optional, can be implemented later)
            return res.status(403).json({
                success: false,
                message: "Your gym's platform subscription has expired.",
                code: 'SUBSCRIPTION_EXPIRED'
            });
        }

        // Block write operations if trial ended
        if (status === 'trial' && gym.platformSubscription?.trialEndsAt && new Date() > gym.platformSubscription.trialEndsAt) {
            if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
                return res.status(403).json({
                    success: false,
                    message: "Trial period ended. Please upgrade your subscription to continue making changes.",
                    code: 'TRIAL_ENDED'
                });
            }
        }

        next();
    } catch (error) {
        console.error('Gym subscription check error:', error);
        res.status(500).json({
            success: false,
            message: 'Error checking gym subscription',
            error: error.message
        });
    }
};

module.exports = {
    checkGymSubscription
};
