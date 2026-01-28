const axios = require('axios');
const Payment = require('../models/Payment');
const Subscription = require('../models/Subscription');

// M-Pesa Integration (Mock/Sandbox)
const mpesa = {
    lipaNaMpesa: async (phoneNumber, amount, reference) => {
        // In production, this would make a request to M-Pesa API (Daraja etc.)
        // For now, we simulate a successful request
        console.log(`[M-Pesa] Initiating payment for ${phoneNumber}: ${amount} MZN (Ref: ${reference})`);

        return {
            success: true,
            transactionId: `MP${Date.now()}`,
            message: 'Customer Notification Sent'
        };
    }
};

// e-Mola Integration (Mock/Sandbox)
const emola = {
    payment: async (phoneNumber, amount, reference) => {
        // In production, makes request to e-Mola API
        console.log(`[e-Mola] Initiating payment for ${phoneNumber}: ${amount} MZN (Ref: ${reference})`);

        return {
            success: true,
            transactionId: `EM${Date.now()}`,
            message: 'Payment Pending'
        };
    }
};

exports.initiatePayment = async (req, res) => {
    try {
        const { amount, phoneNumber, method, subscriptionId, type } = req.body;

        if (!amount || !phoneNumber || !method) {
            return res.status(400).json({
                success: false,
                message: 'Please provide amount, phone number and payment method'
            });
        }

        const reference = `INV-${Date.now()}`;
        let gatewayResponse;

        // Create pending payment record
        const payment = new Payment({
            userId: req.userId,
            gymId: req.gymId,
            amount,
            currency: 'MZN',
            status: 'pending',
            method,
            transactionId: null, // Will update after gateway response
            reference,
            type: type || 'subscription',
            subscriptionId: subscriptionId || null,
            metadata: {
                phoneNumber
            }
        });

        await payment.save();

        // Call Payment Gateway
        if (method === 'mpesa') {
            gatewayResponse = await mpesa.lipaNaMpesa(phoneNumber, amount, reference);
        } else if (method === 'emola') {
            gatewayResponse = await emola.payment(phoneNumber, amount, reference);
        } else if (method === 'cash') {
            // Only admin/manager/receptionist can initiate cash payments directly as 'completed' usually
            // but here we might just start it as pending for manual verification
            gatewayResponse = { success: true, transactionId: `CASH${Date.now()}` };
        } else {
            return res.status(400).json({ success: false, message: 'Invalid payment method' });
        }

        if (gatewayResponse.success) {
            payment.transactionId = gatewayResponse.transactionId;

            // For simulation purposes, let's auto-complete it if it's strictly simulation
            // In real world, we wait for Callback/Webhook
            // let's leave it pending, and have a webhook endpoint to confirm

            await payment.save();

            res.status(200).json({
                success: true,
                message: 'Payment initiated successfully',
                data: payment
            });
        } else {
            payment.status = 'failed';
            await payment.save();
            res.status(400).json({
                success: false,
                message: 'Payment gateway failed',
                error: gatewayResponse.message
            });
        }

    } catch (error) {
        console.error('Payment Error:', error);
        res.status(500).json({
            success: false,
            message: 'Error initiating payment',
            error: error.message
        });
    }
};

// Webhook for Payment Gateways (Simulated)
exports.webhook = async (req, res) => {
    try {
        const { transactionId, status } = req.body;

        const payment = await Payment.findOne({ transactionId });
        if (!payment) {
            return res.status(404).json({ success: false, message: 'Payment not found' });
        }

        payment.status = status; // 'completed', 'failed'
        await payment.save();

        // If completed and is subscription, activate subscription
        if (status === 'completed' && payment.type === 'subscription' && payment.subscriptionId) {
            const subscription = await Subscription.findById(payment.subscriptionId);
            if (subscription) {
                subscription.status = 'active';
                subscription.paymentStatus = 'paid';
                subscription.startDate = new Date();
                // Calculate end date based on plan - hardcoded for now to 30 days if not set
                const endDate = new Date();
                endDate.setDate(endDate.getDate() + 30);
                subscription.endDate = endDate;

                await subscription.save();
            }
        }

        res.json({ success: true, message: 'Webhook received' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getPayments = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const query = { gymId: req.gymId };

        if (req.user.role === 'member') {
            query.userId = req.userId;
        }

        if (status) query.status = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [payments, total] = await Promise.all([
            Payment.find(query)
                .populate('userId', 'profile.firstName profile.lastName email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Payment.countDocuments(query)
        ]);

        res.json({
            success: true,
            data: payments,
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

exports.getPayment = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('userId', 'profile.firstName profile.lastName email');

        if (!payment) {
            return res.status(404).json({ success: false, message: 'Payment not found' });
        }

        if (req.user.role === 'member' && payment.userId._id.toString() !== req.userId.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        res.json({ success: true, data: payment });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
