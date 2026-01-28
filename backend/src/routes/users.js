const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');
const { checkGymSubscription } = require('../middleware/gymMiddleware');

/**
 * @route   GET /api/users
 * @desc    Get all users (filtered by gym for non-platform-admins)
 * @access  Private (Admin, Owner, Manager)
 */
router.get('/', authenticate, authorize('admin', 'owner', 'manager'), async (req, res) => {
    try {
        const { role, status, search, page = 1, limit = 20 } = req.query;

        const query = {};

        // Filter by gym for non-platform-admins
        if (req.userRole !== 'admin') {
            query.gymId = req.gymId;
        }

        // Filter by role
        if (role) {
            query.role = role;
        }

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Search
        if (search) {
            query.$or = [
                { email: { $regex: search, $options: 'i' } },
                { 'profile.firstName': { $regex: search, $options: 'i' } },
                { 'profile.lastName': { $regex: search, $options: 'i' } },
                { 'memberData.membershipId': { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [users, total] = await Promise.all([
            User.find(query)
                .select('-password')
                .populate('gymId', 'name')
                .skip(skip)
                .limit(parseInt(limit))
                .sort({ createdAt: -1 }),
            User.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: users,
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
            message: 'Error fetching users',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get('/:id', authenticate, async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select('-password')
            .populate('gymId', 'name contact address');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check permission
        if (req.userRole !== 'admin' && req.userRole !== 'manager' && req.userId.toString() !== user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching user',
            error: error.message
        });
    }
});

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private
 */
router.put('/:id', authenticate, checkGymSubscription, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check permission
        const isSelf = req.userId.toString() === user._id.toString();
        const isManager = (req.userRole === 'manager' || req.userRole === 'owner') && req.gymId?.toString() === user.gymId?.toString();
        const isAdmin = req.userRole === 'admin';

        if (!isSelf && !isManager && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Fields that can be updated
        const allowedUpdates = ['profile', 'memberData', 'instructorData'];
        const updates = {};

        allowedUpdates.forEach(field => {
            if (req.body[field]) {
                updates[field] = { ...user[field].toObject(), ...req.body[field] };
            }
        });

        // Only managers/owners/admins can update role and status
        if (isManager || isAdmin) {
            if (req.body.role) updates.role = req.body.role;
            if (req.body.status) updates.status = req.body.status;
        }

        Object.assign(user, updates);
        await user.save();

        res.json({
            success: true,
            message: 'User updated successfully',
            data: user.toPublicJSON()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating user',
            error: error.message
        });
    }
});

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting user',
            error: error.message
        });
    }
});

module.exports = router;
