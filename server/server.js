require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');

// Import route files
const authRoutes = require('./routes/authRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const scoreRoutes = require('./routes/scoreRoutes');
const drawRoutes = require('./routes/drawRoutes');
const prizeRoutes = require('./routes/prizeRoutes');
const charityRoutes = require('./routes/charityRoutes');
const winnerRoutes = require('./routes/winnerRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// ----- Global middleware -----
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



// ----- API Routes -----
app.use('/api/auth', authRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/scores', scoreRoutes);
app.use('/api/draws', drawRoutes);
app.use('/api/prizes', prizeRoutes);
app.use('/api/charities', charityRoutes);
app.use('/api/winners', winnerRoutes);
app.use('/api/admin', adminRoutes);

// ----- Health check -----
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Golf Charity Platform API is running.',
    data: { timestamp: new Date().toISOString() },
  });
});

// ----- 404 handler -----
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found.`,
    data: null,
  });
});

// ----- Global error handler -----
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error.',
    data: null,
  });
});

// ----- Start server -----
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();

module.exports = app;
