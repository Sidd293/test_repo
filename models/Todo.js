const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  data: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
});

const drawingSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  data: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

const todoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 200, trim: true },
    description: { type: String, default: '' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
    images: { type: [imageSchema], default: [] },
    drawings: { type: [drawingSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Todo', todoSchema);
