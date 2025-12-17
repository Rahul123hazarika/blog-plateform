const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./database/connection');
const postsRouter = require('./routes/posts');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
    origin: process.env.NODE_ENV === 'development'
        ? ['http://localhost:3000', 'http://localhost:5173']
        : process.env.FRONTEND_URL,
    credentials: true
}));

app.use(helmet()); // Security headers
app.use(morgan('dev')); // HTTP request logger
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url} - ${new Date().toISOString()}`);
    next();
});

// Routes
app.use('/api/posts', postsRouter);

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to the Blog API with MongoDB',
        version: '1.0.0',
        database: 'MongoDB with Mongoose',
        endpoints: {
            getAllPosts: {
                method: 'GET',
                path: '/api/posts',
                queryParams: ['page', 'limit', 'sortBy', 'sortOrder', 'author', 'tag', 'search', 'publishedOnly']
            },
            getSinglePost: 'GET /api/posts/:id',
            createPost: 'POST /api/posts',
            updatePost: {
                full: 'PUT /api/posts/:id',
                partial: 'PATCH /api/posts/:id'
            },
            deletePost: 'DELETE /api/posts/:id',
            searchPosts: 'GET /api/posts/search/:query',
            postsByTag: 'GET /api/posts/tag/:tag',
            statistics: 'GET /api/posts/stats/summary'
        }
    });
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'UP',
        timestamp: new Date().toISOString(),
        database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found'
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        error: process.env.NODE_ENV === 'development' ? message : 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    // Close server & exit process
    process.exit(1);
});

// Start server only if we're not testing
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`🚀 Server is running on http://localhost:${PORT}`);
        console.log(`📚 API Documentation available at http://localhost:${PORT}`);
        console.log(`🗄️  Database: ${process.env.MONGODB_URI}`);
    });
}

module.exports = app;