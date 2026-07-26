const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'notes.json');

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // serve frontend

// Helper: Read notes
const readNotes = () => {
  if (!fs.existsSync(DB_FILE)) return [];
  const data = fs.readFileSync(DB_FILE);
  return JSON.parse(data);
};

// Helper: Write notes
const writeNotes = (notes) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(notes, null, 2));
};

// 1. GET /notes - Get all notes
app.get('/api/notes', (req, res) => {
  const notes = readNotes();
  res.json(notes);
});

// 2. POST /notes - Create new note
app.post('/api/notes', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content required' });
  }
  
  const notes = readNotes();
  const newNote = {
    id: uuidv4(),
    title,
    content,
    createdAt: new Date().toISOString()
  };
  
  notes.push(newNote);
  writeNotes(notes);
  res.status(201).json(newNote);
});

// 3. DELETE /notes/:id - Delete note
app.delete('/api/notes/:id', (req, res) => {
  const { id } = req.params;
  let notes = readNotes();
  const initialLength = notes.length;
  
  notes = notes.filter(note => note.id !== id);
  
  if (notes.length === initialLength) {
    return res.status(404).json({ error: 'Note not found' });
  }
  
  writeNotes(notes);
  res.status(200).json({ message: 'Note deleted' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});