const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(cors({
  origin: [clientUrl, 'http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json());

// Import Routes
const applicantsRouter = require('./routes/applicants');
const membersRouter = require('./routes/members');
const onboardingRouter = require('./routes/onboarding');
const projectsRouter = require('./routes/projects');
const tasksRouter = require('./routes/tasks');
const dashboardRouter = require('./routes/dashboard');
const aiRouter = require('./routes/ai');

// Mount Routes
app.use('/api/applicants', applicantsRouter);
app.use('/api/members', membersRouter);
app.use('/api/onboarding', onboardingRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/ai', aiRouter);

// API Health Route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'CircleOps API'
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error occurred.', details: err.message });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
