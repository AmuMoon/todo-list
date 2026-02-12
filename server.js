const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'todos.json');

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize data file
async function initDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, JSON.stringify([]));
  }
}

// Get all todos
app.get('/api/todos', async (req, res) => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    const todos = JSON.parse(data);
    res.json(todos);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read todos' });
  }
});

// Add new todo
app.post('/api/todos', async (req, res) => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    const todos = JSON.parse(data);
    
    const newTodo = {
      id: Date.now().toString(),
      text: req.body.text,
      completed: false,
      createdAt: new Date().toISOString()
    };
    
    todos.push(newTodo);
    await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2));
    
    res.status(201).json(newTodo);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add todo' });
  }
});

// Toggle todo complete status
app.put('/api/todos/:id', async (req, res) => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    const todos = JSON.parse(data);
    
    const todo = todos.find(t => t.id === req.params.id);
    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    
    todo.completed = !todo.completed;
    await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2));
    
    res.json(todo);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

// Delete todo
app.delete('/api/todos/:id', async (req, res) => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    let todos = JSON.parse(data);
    
    todos = todos.filter(t => t.id !== req.params.id);
    await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2));
    
    res.json({ message: 'Todo deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, async () => {
  await initDataFile();
  console.log(`🚀 Todo List server running on port ${PORT}`);
});
