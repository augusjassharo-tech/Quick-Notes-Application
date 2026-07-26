const API_URL = '/api/notes';
const titleInput = document.getElementById('title');
const contentInput = document.getElementById('content');
const addBtn = document.getElementById('addBtn');
const notesContainer = document.getElementById('notesContainer');

// Load notes on page load
document.addEventListener('DOMContentLoaded', fetchNotes);

// Add note
addBtn.addEventListener('click', async () => {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title || !content) {
    alert('Please fill both title and content');
    return;
  }

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, content })
    });
    
    if (res.ok) {
      titleInput.value = '';
      contentInput.value = '';
      fetchNotes();
    }
  } catch (err) {
    console.error('Error adding note:', err);
  }
});

// Fetch all notes
async function fetchNotes() {
  try {
    const res = await fetch(API_URL);
    const notes = await res.json();
    displayNotes(notes);
  } catch (err) {
    notesContainer.innerHTML = '<p class="loading">Failed to load notes</p>';
  }
}

// Display notes
function displayNotes(notes) {
  if (notes.length === 0) {
    notesContainer.innerHTML = '<p class="loading">No notes yet. Create one above!</p>';
    return;
  }

  notesContainer.innerHTML = notes
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map(note => `
      <div class="note-card">
        <div class="note-content">
          <h3>${escapeHtml(note.title)}</h3>
          <p>${escapeHtml(note.content)}</p>
          <small>${new Date(note.createdAt).toLocaleString()}</small>
        </div>
        <button class="delete-btn" onclick="deleteNote('${note.id}')">Delete</button>
      </div>
    `).join('');
}

// Delete note
async function deleteNote(id) {
  if (!confirm('Delete this note?')) return;
  
  try {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    fetchNotes();
  } catch (err) {
    console.error('Error deleting note:', err);
  }
}

// Prevent XSS
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}