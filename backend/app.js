const express = require('express');
const cors = require('cors');
const taskRoutes = require('./routes/tasks');

// app.js builds and configures the Express app but does NOT start it
// listening or connect to MongoDB - that's server.js's job.
//
// Why split them? Tests can `require('./app')` and spin it up on a random
// port against a throwaway test database, without accidentally starting the
// real server on port 3000 or connecting to your dev database. This
// "app vs. server" split is a very common pattern in Express codebases.
const app = express();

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

module.exports = app;
