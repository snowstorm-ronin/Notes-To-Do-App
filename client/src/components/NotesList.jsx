import { useEffect, useState } from 'react';
import axios from 'axios';

function NotesList({ selectedNoteId, onSelect, onCreateNew }) {
  const [notes, setNotes] = useState([]);

  const fetchNotes = async () => {
    const res = await axios.get('http://localhost:5000/api/notes');
    setNotes(res.data);
  };

  useEffect(() => {
    fetchNotes();
    const handler = () => fetchNotes();
    window.addEventListener('notesUpdated', handler);
    return () => window.removeEventListener('notesUpdated', handler);
  }, []);

  const formatDate = (utcString) => {
    return new Date(utcString).toLocaleString();
  };

  return (
    <aside className="notes-sidebar">
      <button className="new-note-btn" onClick={onCreateNew}>
        + New Note
      </button>
      <ul className="notes-list">
        {notes.map(note => (
          <li
            key={note.id}
            className={`note-item ${note.id === selectedNoteId ? 'selected' : ''}`}
            onClick={() => onSelect(note.id)}
          >
            <div className="note-title">{note.title || 'Untitled'}</div>
            <div className="note-time">{formatDate(note.updated_at)}</div>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default NotesList;