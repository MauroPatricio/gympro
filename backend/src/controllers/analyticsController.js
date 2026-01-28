const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Gym = require('../models/Gym');
const CheckIn = require('../models/CheckIn');
const Payment = require('../models/Payment');

/**
 * Get dashboard analytics
 */
const getDashboardAnalytics = async (req, res) => {
    try {
        const { gymId, userRole, userId } = req;
        const query = {};

        // Filter by gym if not platform admin
        if (userRole !== 'admin') {
            if (!gymId) {
                return res.status(400).json({
                    success: false,
                    message: 'Gym context is required for analytics'
                });
            }
            query.gymId = gymId;
        }

        // 1. Total Active Members
        const activeMembers = await User.countDocuments({
            ...query,
            role: 'member',
            status: 'active'
        });

        // 2. Revenue (This Month)
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const monthlyRevenue = await Subscription.aggregate([
            {
                $match: {
                    ...(query.gymId ? { gymId: query.gymId } : {}),
                    status: { $in: ['active', 'expiring'] },
                    updatedAt: { $gte: startOfMonth }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$amount' }
                }
            }
        ]);

        // 3. Top Selling Plan
        const topPlan = await Subscription.aggregate([
            {
                $match: query.gymId ? { gymId: query.gymId } : {}
            },
            {
                $group: {
                    _id: '$planType',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 1 }
        ]);

        // 4. Check-ins Today
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const checkinsToday = await CheckIn.countDocuments({
            ...query,
            checkInTime: { $gte: startOfToday }
        });

        // 5. Multi-gym stats (Owner only)
        let multiGymStats = [];
        if (userRole === 'owner' || userRole === 'admin') {
            multiGymStats = await Gym.aggregate([
                {
                    $match: userRole === 'owner' ? { ownerId: userId } : {}
                },
                {
                    $lookup: {
                        from: 'users',
                        localField: '_id',
                        foreignField: 'gymId',
                        as: 'members'
                    }
                },
                {
                    $project: {
                        name: 1,
                        memberCount: {
                            $size: {
                                $filter: {
                                    input: '$members',
                                    as: 'member',
                                    cond: { $eq: ['$$member.role', 'member'] }
                                }
                            }
                        }
                    }
                },
                { $sort: { memberCount: -1 } }
            ]);
        }

        res.json({
            success: true,
            data: {
                metrics: {
                    activeMembers,
                    monthlyRevenue: monthlyRevenue[0]?.total || 0,
                    topPlan: topPlan[0]?._id || 'N/A',
                    checkinsToday
                },
                multiGymStats
            }
        });
    } catch (error) {
        console.error('Analytics error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching analytics',
            error: error.message
        });
    }
};

module.exports = {
    getDashboardAnalytics
};
