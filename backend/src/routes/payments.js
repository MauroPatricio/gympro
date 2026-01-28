const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const {
    initiatePayment,
    webhook,
    getPayments,
    getPayment
} = require('../controllers/paymentController');

// Webhook for payment gateway callbacks
router.post('/webhook', webhook);

// Protected routes
router.use(authenticate);

router.post('/', initiatePayment);
router.get('/', getPayments);
router.get('/:id', getPayment);

module.exports = router;
