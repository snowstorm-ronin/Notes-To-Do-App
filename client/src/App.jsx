import { useState } from 'react';
import NotesList from './components/NotesList';
import NoteEditor from './components/NoteEditor';
import TodoApp from './components/TodoApp';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState('notes');
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [creatingNew, setCreatingNew] = useState(false);

  return (
    <div className="app-container">
      <nav className="main-nav">
        <button
          className={`nav-btn ${activeView === 'notes' ? 'active' : ''}`}
          onClick={() => { setActiveView('notes'); setSelectedNoteId(null); setCreatingNew(false); }}
        >
          📒 Notes
        </button>
        <button
          className={`nav-btn ${activeView === 'todos' ? 'active' : ''}`}
          onClick={() => setActiveView('todos')}
        >
          ✅ To-Do Lists
        </button>
      </nav>

      <main className="main-content">
        {activeView === 'notes' ? (
          <div className="notes-layout">
            <NotesList
              selectedNoteId={selectedNoteId}
              onSelect={(id) => { setSelectedNoteId(id); setCreatingNew(false); }}
              onCreateNew={() => { setSelectedNoteId(null); setCreatingNew(true); }}
            />
            <NoteEditor
              noteId={selectedNoteId}
              isNew={creatingNew}
              onSaved={() => {
                setCreatingNew(false);
                window.dispatchEvent(new Event('notesUpdated'));
              }}
            />
          </div>
        ) : (
          <TodoApp />
        )}
      </main>
    </div>
  );
}

export default App;