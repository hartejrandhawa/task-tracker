require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const taskRoutes = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 3000;

// MONGO_URI comes from a .env file (see .env.example). For local dev,
// this is usually "mongodb://localhost:27017/task-tracker" if you have
// MongoDB installed locally, or a MongoDB Atlas connection string (Atlas
// is MongoDB's free-tier hosted cloud database - the easiest way to get
// a real MongoDB instance running without installing anything locally).
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/task-tracker';

// Middleware setup
app.use(cors()); // allows the Angular app (different port) to call this API
app.use(express.json()); // parses incoming JSON request bodies into req.body

// Mount the task routes under /api/tasks
// So router.get('/') in routes/tasks.js actually handles GET /api/tasks
app.use('/api/tasks', taskRoutes);

// Simple health check endpoint
app.get('/', (req, res) => {
  res.json({ status: 'Task Tracker API is running' });
});

// Connect to MongoDB, then start the server only once the connection
// succeeds. This ordering matters: if you start accepting requests before
// the DB is connected, early requests could fail unpredictably.
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
