require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const registerNotificationListeners = require('./listeners/notificationListener');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();

// Enable CORS for frontend and expose X-Cache header if needed
app.use(
  cors({
    exposedHeaders: ['X-Cache'],
  })
);

// Exact middleware order required by Task 3
app.use(requestLogger);
app.use(express.json());

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// 404 and Global Error Handler
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Register EventEmitter listeners once when server starts
registerNotificationListeners();

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SwiftParcel backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
