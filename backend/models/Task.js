const mongoose = require('mongoose');

// A Mongoose Schema defines the SHAPE of documents in a MongoDB collection.
// MongoDB itself is schema-less (it'll happily store any JSON blob you
// throw at it), but Mongoose adds a validation/structure layer on top,
// which is what most real-world Node + MongoDB projects actually use
// rather than talking to the raw MongoDB driver directly.
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      // Validation lives on the schema so EVERY write path (create, update)
      // gets the same rules - the routes don't each have to remember them.
      maxlength: [200, 'Title must be 200 characters or fewer']
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description must be 1000 characters or fewer']
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  {
    // This automatically adds createdAt / updatedAt fields and keeps
    // them in sync - one less thing to manage by hand.
    timestamps: true
  }
);

// mongoose.model() turns the schema into an actual model you can query
// with (Task.find(), Task.create(), etc.). Mongoose will automatically
// look for/create a MongoDB collection called "tasks" (it lowercases and
// pluralizes the model name "Task" by convention).
module.exports = mongoose.model('Task', taskSchema);
