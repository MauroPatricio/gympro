const express = require('express');
const router = express.Router();
const Gym = require('../models/Gym');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');

/**
 * @route   POST /api/gyms
 * @desc    Create a new gym
 * @access  Private (Admin or Owner)
 */
router.post('/', authenticate, authorize('admin', 'owner'), async (req, res) => {
    try {
        const gym = new Gym({
            ...req.body,
            ownerId: req.userId
        });

        await gym.save();

        res.status(201).json({
            success: true,
            message: 'Gym created successfully',
            data: gym
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating gym',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/gyms
 * @desc    Get all gyms
 * @access  Private (Admin) / Public (with optionalAuth)
 */
router.get('/', authenticate, async (req, res) => {
    try {
        const { city, province, status, page = 1, limit = 20 } = req.query;

        const query = {};

        if (city) query['address.city'] = city;
        if (province) query['address.province'] = province;
        if (status) query.status = status;

        // Filtering based on role
        if (req.userRole === 'owner') {
            query.ownerId = req.userId;
        } else if (req.userRole !== 'admin') {
            // Regular users only see active gyms
            query.status = 'active';
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [gyms, total] = await Promise.all([
            Gym.find(query)
                .populate('ownerId', 'email profile.firstName profile.lastName')
                .skip(skip)
                .limit(parseInt(limit))
                .sort({ createdAt: -1 }),
            Gym.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: gyms,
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
            message: 'Error fetching gyms',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/gyms/:id
 * @desc    Get gym by ID
 * @access  Public
 */
router.get('/:id', async (req, res) => {
    try {
        const gym = await Gym.findById(req.params.id)
            .populate('ownerId', 'email profile.firstName profile.lastName');

        if (!gym) {
            return res.status(404).json({
                success: false,
                message: 'Gym not found'
            });
        }

        res.json({
            success: true,
            data: gym
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching gym',
            error: error.message
        });
    }
});

/**
 * @route   PUT /api/gyms/:id
 * @desc    Update gym
 * @access  Private (Admin or Gym Owner/Manager)
 */
router.put('/:id', authenticate, async (req, res) => {
    try {
        const gym = await Gym.findById(req.params.id);

        if (!gym) {
            return res.status(404).json({
                success: false,
                message: 'Gym not found'
            });
        }

        // Check permission
        const isOwner = gym.ownerId.toString() === req.userId.toString();
        const isManager = req.userRole === 'manager' && req.gymId?.toString() === gym._id.toString();
        const isAdmin = req.userRole === 'admin';

        if (!isOwner && !isManager && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Update gym
        Object.assign(gym, req.body);
        await gym.save();

        res.json({
            success: true,
            message: 'Gym updated successfully',
            data: gym
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating gym',
            error: error.message
        });
    }
});

/**
 * @route   DELETE /api/gyms/:id
 * @desc    Delete gym
 * @access  Private (Admin or Gym Owner)
 */
router.delete('/:id', authenticate, async (req, res) => {
    try {
        const gym = await Gym.findById(req.params.id);

        if (!gym) {
            return res.status(404).json({
                success: false,
                message: 'Gym not found'
            });
        }

        // Check permission
        const isOwner = gym.ownerId.toString() === req.userId.toString();
        const isAdmin = req.userRole === 'admin';

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        await Gym.findByIdAndDelete(req.params.id);

        if (!gym) {
            return res.status(404).json({
                success: false,
                message: 'Gym not found'
            });
        }

        res.json({
            success: true,
            message: 'Gym deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting gym',
            error: error.message
        });
    }
});

module.exports = router;
