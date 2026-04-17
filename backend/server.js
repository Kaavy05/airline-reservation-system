// backend/server.js
// Main entry point. Sets up Express, connects to Oracle, mounts all routes.

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./db/connection');

// Import all route files
const airportRoutes = require('./routes/airports');
const planeRoutes = require('./routes/planes');
const passengerRoutes = require('./routes/passengers');
const flightRoutes = require('./routes/flights');
const reservationRoutes = require('./routes/reservations');
const employeeRoutes = require('./routes/employees');
const staffRoutes = require('./routes/staff');
const dashboardRoutes = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:3000' })); // allow React dev server
app.use(express.json()); // parse JSON request bodies

// Health check endpoint — useful for testing if server is alive
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ABC Airlines API is running' });
});

// Mount routes — all prefixed with /api
app.use('/api/airports', airportRoutes);
app.use('/api/planes', planeRoutes);
app.use('/api/passengers', passengerRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Global error handler — catches any unhandled errors from routes
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

// Start server only after DB pool is ready
async function startServer() {
  await db.initialize();
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`   API docs: http://localhost:${PORT}/api/health`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
