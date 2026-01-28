require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const http = require('http');
const socketIo = require('socket.io');
const rateLimit = require('express-rate-limit');
const connectDB = require('./src/config/database');
const { getPublicIP } = require('./src/utils/network');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: process.env.CORS_ORIGIN?.split(',') || '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']
    }
});

// Make io accessible throughout the app
app.set('io', io);

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') || '*',
    credentials: true
}));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined'));
}

// Rate limiting
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// Routes
app.get('/', (req, res) => {
    res.json({
        message: '🏋️‍♂️ GymPro+ API',
        version: '1.0.0',
        status: 'active',
        timestamp: new Date().toISOString()
    });
});

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/users', require('./src/routes/users'));
app.use('/api/gyms', require('./src/routes/gyms'));
app.use('/api/memberships', require('./src/routes/memberships'));
app.use('/api/subscriptions', require('./src/routes/subscriptions'));
app.use('/api/payments', require('./src/routes/payments'));
app.use('/api/workouts', require('./src/routes/workouts'));
app.use('/api/exercises', require('./src/routes/exercises'));
app.use('/api/nutrition', require('./src/routes/nutrition'));
app.use('/api/checkin', require('./src/routes/checkin'));
app.use('/api/progress', require('./src/routes/progress'));
app.use('/api/analytics', require('./src/routes/analytics'));
app.use('/api/notifications', require('./src/routes/notifications'));
app.use('/api/plans', require('./src/routes/plans'));

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log(`✅ Client connected: ${socket.id}`);

    socket.on('join', (userId) => {
        socket.join(`user_${userId}`);
        console.log(`User ${userId} joined their room`);
    });

    socket.on('disconnect', () => {
        console.log(`❌ Client disconnected: ${socket.id}`);
    });
});

// Database connection and server startup
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        // Get public IP
        const publicIP = await getPublicIP();
        console.log('\n🌐 System Information:');
        console.log(`   Public IP: ${publicIP}`);
        console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);

        // Connect to MongoDB
        console.log('\n📊 Database Status:');
        const dbConnected = await connectDB();

        if (dbConnected) {
            console.log('   ✅ MongoDB connected successfully');
        } else {
            console.log('   ⚠️  O servidor nao conseguiu se connectar com o mongoBD devido falta de permissoes de servidor');
            console.log('   ⚠️  Server will continue running with limited functionality');
        }

        // Start server
        server.listen(PORT, () => {
            console.log(`\n🏋️‍♂️  GymPro+ Backend Server`);
            console.log(`   Servidor disponivel e escutando na porta ${PORT}`);
            console.log(`   Local: http://localhost:${PORT}`);
            if (publicIP !== 'Unable to fetch') {
                console.log(`   Network: http://${publicIP}:${PORT}`);
            }
            console.log('\n📡 Socket.IO ready for real-time connections');
            console.log('\n✨ Ready to serve!\n');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
