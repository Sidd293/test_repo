const express = require('express');
const router = express.Router();
const Todo = require('../models/Todo');

router.get('/', async (req, res) => {
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    res.json({ todos });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Gallery: all images across all todos, newest first
router.get('/gallery', async (req, res) => {
  try {
    const todos = await Todo.find({ 'images.0': { $exists: true } }).select('title images');
    const images = [];
    todos.forEach((todo) => {
      todo.images.forEach((img) => {
        images.push({
          _id: img._id,
          filename: img.filename,
          data: img.data,
          uploadedAt: img.uploadedAt,
          todoId: todo._id,
          todoTitle: todo.title,
        });
      });
    });
    images.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    res.json({ images });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, priority, status } = req.body;
    const todo = await Todo.create({ title, description, priority, status });
    res.status(201).json(todo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { title, description, priority, status } = req.body;
    const todo = await Todo.findByIdAndUpdate(
      req.params.id,
      { title, description, priority, status },
      { new: true, runValidators: true }
    );
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.json(todo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/images', async (req, res) => {
  try {
    const { filename, data } = req.body;
    if (!filename || !data) return res.status(400).json({ error: 'filename and data are required' });
    const todo = await Todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    todo.images.push({ filename, data, uploadedAt: new Date() });
    await todo.save();
    const added = todo.images[todo.images.length - 1];
    res.status(201).json(added);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id/images/:imageId', async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    todo.images = todo.images.filter((img) => img._id.toString() !== req.params.imageId);
    await todo.save();
    res.json({ message: 'Image deleted', todo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/drawings', async (req, res) => {
  try {
    const { filename, data } = req.body;
    if (!filename || !data) return res.status(400).json({ error: 'filename and data are required' });
    const todo = await Todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    todo.drawings.push({ filename, data, createdAt: new Date() });
    await todo.save();
    const added = todo.drawings[todo.drawings.length - 1];
    res.status(201).json(added);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id/drawings/:drawingId', async (req, res) => {
  try {
    const todo = await Todo.findById(req.params.id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    todo.drawings = todo.drawings.filter((d) => d._id.toString() !== req.params.drawingId);
    await todo.save();
    res.json({ message: 'Drawing deleted', todo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
