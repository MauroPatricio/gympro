const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const User = require('../models/User');
const Gym = require('../models/Gym');
const Subscription = require('../models/Subscription');
const { authenticate } = require('../middleware/auth');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (member)
 * @access  Public
 */
router.post('/register', async (req, res) => {
    try {
        const { email, password, firstName, lastName, phone, gymId } = req.body;

        // Validation
        if (!email || !password || !firstName || !lastName) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        // Verify gym exists
        if (gymId) {
            const gym = await Gym.findById(gymId);
            if (!gym) {
                return res.status(404).json({
                    success: false,
                    message: 'Gym not found'
                });
            }
        }

        // Generate membership ID
        const memberCount = await User.countDocuments({ role: 'member' });
        const membershipId = `GYM${String(memberCount + 1).padStart(6, '0')}`;

        // Generate QR Code
        const qrCodeData = JSON.stringify({
            userId: membershipId,
            type: 'checkin'
        });
        const qrCode = await QRCode.toDataURL(qrCodeData);

        // Create user
        const user = new User({
            email: email.toLowerCase(),
            password,
            role: 'member',
            gymId,
            profile: {
                firstName,
                lastName,
                phone
            },
            memberData: {
                membershipId,
                qrCode
            },
            status: 'trial'
        });

        await user.save();

        // Create trial subscription
        const subscription = new Subscription({
            userId: user._id,
            gymId,
            planType: 'trial',
            status: 'trial',
            amount: 0
        });

        await subscription.save();

        // Generate token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            data: {
                user: user.toPublicJSON(),
                subscription,
                token
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Error registering user',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Find user with password
        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if user is blocked
        if (user.status === 'blocked') {
            return res.status(403).json({
                success: false,
                message: 'Your account has been blocked. Please contact support.'
            });
        }

        // Update last login
        user.lastLogin = new Date();
        await user.save();

        // Generate token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        // Get subscription info if member
        let subscription = null;
        if (user.role === 'member') {
            subscription = await Subscription.findOne({
                userId: user._id,
                status: { $in: ['trial', 'active', 'suspended'] }
            }).sort({ createdAt: -1 });
        }

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user: user.toPublicJSON(),
                subscription,
                token
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Error logging in',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', authenticate, async (req, res) => {
    try {
        const user = await User.findById(req.userId);

        let subscription = null;
        if (user.role === 'member') {
            subscription = await Subscription.findOne({
                userId: user._id,
                status: { $in: ['trial', 'active', 'suspended'] }
            }).sort({ createdAt: -1 });
        }

        res.json({
            success: true,
            data: {
                user: user.toPublicJSON(),
                subscription
            }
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
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Private
 */
router.post('/refresh', authenticate, async (req, res) => {
    try {
        const token = jwt.sign(
            { userId: req.userId },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        res.json({
            success: true,
            data: { token }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error refreshing token',
            error: error.message
        });
    }
});

module.exports = router;
