const Subscription = require('../models/Subscription');

/**
 * Middleware to check if user has active subscription
 */
const checkSubscription = async (req, res, next) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        // Admins and managers bypass subscription check
        if (['admin', 'manager'].includes(req.userRole)) {
            return next();
        }

        // Find active subscription
        const subscription = await Subscription.findOne({
            userId: req.userId,
            gymId: req.gymId,
            status: { $in: ['trial', 'active', 'expiring'] }
        });

        if (!subscription) {
            return res.status(403).json({
                success: false,
                message: 'No active subscription found',
                code: 'NO_SUBSCRIPTION'
            });
        }

        // Check if subscription is still valid
        if (!subscription.isActive()) {
            return res.status(403).json({
                success: false,
                message: 'Your subscription has expired',
                code: 'SUBSCRIPTION_EXPIRED'
            });
        }

        // Check for overdue payment
        if (subscription.isOverdue()) {
            return res.status(403).json({
                success: false,
                message: 'Payment overdue. Please update your payment to continue.',
                code: 'PAYMENT_OVERDUE',
                data: {
                    nextPaymentDate: subscription.nextPaymentDate,
                    amount: subscription.nextPaymentAmount || subscription.amount
                }
            });
        }

        // Attach subscription to request
        req.subscription = subscription;

        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error checking subscription',
            error: error.message
        });
    }
};

module.exports = {
    checkSubscription
};
