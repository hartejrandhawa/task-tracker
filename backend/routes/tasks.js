const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Task = require('../models/Task');

// This file is the "controller" layer - it translates HTTP requests
// (GET/POST/PATCH/DELETE) into Mongoose calls against MongoDB, and
// translates the results back into JSON responses. This is the classic
// REST API pattern: each HTTP verb + path maps to one CRUD operation.

// Only these fields may be set by a client. Without a whitelist, a PATCH
// body like { "_id": "...", "createdAt": "1999" } would be passed straight
// to MongoDB - a classic "mass assignment" bug.
const EDITABLE_FIELDS = ['title', 'description', 'completed'];

function pickEditable(body = {}) {
  const updates = {};
  for (const key of EDITABLE_FIELDS) {
    if (body[key] !== undefined) updates[key] = body[key];
  }
  return updates;
}

// Turns errors into the right status code. A Mongoose ValidationError
// (e.g. title too long) or CastError (e.g. completed: "banana", which can't
// become a Boolean) is the client's fault -> 400. Anything else is
// unexpected -> 500.
function handleError(res, err, fallbackMessage) {
  if (err instanceof mongoose.Error.ValidationError) {
    const message = Object.values(err.errors)[0]?.message || 'Invalid task';
    return res.status(400).json({ error: message });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }
  res.status(500).json({ error: fallbackMessage, details: err.message });
}

// router.param() runs before ANY route that has an :id segment. Doing the
// ObjectId check once here means a malformed id like /api/tasks/abc gets a
// clean 400 instead of Mongoose throwing a CastError (which used to be a 500).
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid task id' });
  }
  next();
});

// GET /api/tasks - fetch all tasks, newest first
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    handleError(res, err, 'Failed to fetch tasks');
  }
});

// GET /api/tasks/:id - fetch a single task
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (err) {
    handleError(res, err, 'Failed to fetch task');
  }
});

// POST /api/tasks - create a new task
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const task = await Task.create({ title, description });
    res.status(201).json(task);
  } catch (err) {
    handleError(res, err, 'Failed to create task');
  }
});

// PATCH /api/tasks/:id - update a task (toggle completed, rename, etc.)
router.patch('/:id', async (req, res) => {
  try {
    const updates = pickEditable(req.body);

    if ('title' in updates && (typeof updates.title !== 'string' || !updates.title.trim())) {
      return res.status(400).json({ error: 'Title cannot be empty' });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true } // return the UPDATED doc, and enforce schema rules
    );

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(task);
  } catch (err) {
    handleError(res, err, 'Failed to update task');
  }
});

// DELETE /api/tasks?completed=true - bulk-delete every completed task
// (powers the "Clear completed" button). Requiring the explicit query
// param means a stray DELETE /api/tasks can't wipe the whole collection.
router.delete('/', async (req, res) => {
  if (req.query.completed !== 'true') {
    return res.status(400).json({ error: 'Use ?completed=true to clear completed tasks' });
  }
  try {
    const result = await Task.deleteMany({ completed: true });
    res.json({ deleted: result.deletedCount });
  } catch (err) {
    handleError(res, err, 'Failed to clear completed tasks');
  }
});

// DELETE /api/tasks/:id - delete a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.status(204).send(); // 204 = success, no content to return
  } catch (err) {
    handleError(res, err, 'Failed to delete task');
  }
});

module.exports = router;
