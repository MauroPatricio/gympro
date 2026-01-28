const { authenticate } = require('../middleware/auth');
const { getDashboardAnalytics } = require('../controllers/analyticsController');

// Dashboard analytics
router.get('/dashboard', authenticate, getDashboardAnalytics);

router.get('/revenue', (req, res) => {
    res.json({ success: true, message: 'Revenue analytics', data: {} });
});

router.get('/members', (req, res) => {
    res.json({ success: true, message: 'Member analytics', data: {} });
});

router.get('/retention', (req, res) => {
    res.json({ success: true, message: 'Retention analytics', data: {} });
});

module.exports = router;
