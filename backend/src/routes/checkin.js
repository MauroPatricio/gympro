const express = require('express');
const router = express.Router();
const CheckIn = require('../models/CheckIn');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const { authenticate } = require('../middleware/auth');
const { checkSubscription } = require('../middleware/subscription');
const { checkGymSubscription } = require('../middleware/gymMiddleware');

/**
 * @route   POST /api/checkin
 * @desc    Check-in to gym
 * @access  Private
 */
router.post('/', authenticate, checkGymSubscription, checkSubscription, async (req, res) => {
    try {
        const { gymId, method = 'qr_code', location } = req.body;

        // Check if user already checked in today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const existingCheckIn = await CheckIn.findOne({
            userId: req.userId,
            gymId,
            checkInTime: { $gte: today },
            status: 'active'
        });

        if (existingCheckIn) {
            return res.status(400).json({
                success: false,
                message: 'You are already checked in',
                data: existingCheckIn
            });
        }

        // Create check-in
        const checkIn = new CheckIn({
            userId: req.userId,
            gymId,
            method,
            location: location ? {
                type: 'Point',
                coordinates: [location.lng, location.lat]
            } : undefined
        });

        await checkIn.save();

        // Send notification via Socket.IO
        const io = req.app.get('io');
        io.to(`gym_${gymId}`).emit('member_checkin', {
            userId: req.userId,
            userName: req.user.profile.fullName,
            time: checkIn.checkInTime
        });

        res.status(201).json({
            success: true,
            message: 'Check-in successful',
            data: checkIn
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error checking in',
            error: error.message
        });
    }
});

/**
 * @route   PUT /api/checkin/:id/checkout
 * @desc    Check-out from gym
 * @access  Private
 */
router.put('/:id/checkout', authenticate, async (req, res) => {
    try {
        const checkIn = await CheckIn.findById(req.params.id);

        if (!checkIn) {
            return res.status(404).json({
                success: false,
                message: 'Check-in not found'
            });
        }

        if (checkIn.userId.toString() !== req.userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        if (checkIn.status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'Check-in already completed'
            });
        }

        checkIn.checkOutTime = new Date();
        checkIn.status = 'completed';
        await checkIn.save();

        res.json({
            success: true,
            message: 'Check-out successful',
            data: checkIn
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error checking out',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/checkin
 * @desc    Get check-in history
 * @access  Private
 */
router.get('/', authenticate, async (req, res) => {
    try {
        const { startDate, endDate, page = 1, limit = 30 } = req.query;

        const query = { userId: req.userId };

        if (startDate || endDate) {
            query.checkInTime = {};
            if (startDate) query.checkInTime.$gte = new Date(startDate);
            if (endDate) query.checkInTime.$lte = new Date(endDate);
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [checkIns, total] = await Promise.all([
            CheckIn.find(query)
                .populate('gymId', 'name address')
                .skip(skip)
                .limit(parseInt(limit))
                .sort({ checkInTime: -1 }),
            CheckIn.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: checkIns,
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
            message: 'Error fetching check-ins',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/checkin/stats
 * @desc    Get check-in statistics
 * @access  Private
 */
router.get('/stats', authenticate, async (req, res) => {
    try {
        const { period = '30' } = req.query; // days

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(period));

        const checkIns = await CheckIn.find({
            userId: req.userId,
            checkInTime: { $gte: startDate }
        });

        const stats = {
            total: checkIns.length,
            thisMonth: 0,
            thisWeek: 0,
            averageDuration: 0,
            longestSession: 0,
            totalDuration: 0
        };

        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - 7);

        let totalDuration = 0;
        let completedSessions = 0;

        checkIns.forEach(checkIn => {
            if (checkIn.checkInTime >= monthStart) stats.thisMonth++;
            if (checkIn.checkInTime >= weekStart) stats.thisWeek++;

            if (checkIn.duration) {
                totalDuration += checkIn.duration;
                completedSessions++;
                if (checkIn.duration > stats.longestSession) {
                    stats.longestSession = checkIn.duration;
                }
            }
        });

        stats.averageDuration = completedSessions > 0 ? Math.round(totalDuration / completedSessions) : 0;
        stats.totalDuration = totalDuration;

        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching stats',
            error: error.message
        });
    }
});

module.exports = router;
