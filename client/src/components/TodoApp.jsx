import { useState, useEffect } from 'react';
import axios from 'axios';
import './TodoApp.css';

function TodoApp() {
  const [lists, setLists] = useState([]);
  const [selectedListId, setSelectedListId] = useState(null);
  const [newListTitle, setNewListTitle] = useState('');
  const [newItemText, setNewItemText] = useState('');

  const fetchLists = async () => {
    const res = await axios.get('http://localhost:5000/api/todos');
    setLists(res.data);
  };

  useEffect(() => { fetchLists(); }, []);

  const createList = async () => {
    if (!newListTitle.trim()) return;
    await axios.post('http://localhost:5000/api/todos/lists', { title: newListTitle });
    setNewListTitle('');
    fetchLists();
  };

  const deleteList = async (id) => {
    await axios.delete(`http://localhost:5000/api/todos/lists/${id}`);
    if (selectedListId === id) setSelectedListId(null);
    fetchLists();
  };

  const addItem = async () => {
    if (!selectedListId || !newItemText.trim()) return;
    await axios.post(`http://localhost:5000/api/todos/lists/${selectedListId}/items`, { text: newItemText });
    setNewItemText('');
    fetchLists();
  };

  const toggleItem = async (item) => {
    await axios.put(`http://localhost:5000/api/todos/items/${item.id}`, { completed: !item.completed });
    fetchLists();
  };

  const deleteItem = async (id) => {
    await axios.delete(`http://localhost:5000/api/todos/items/${id}`);
    fetchLists();
  };

  const currentList = lists.find(l => l.id === selectedListId);

  return (
    <div className="todo-layout">
      <div className="todo-sidebar">
        <h2>My Lists</h2>
        <div className="new-list-form">
          <input
            value={newListTitle}
            onChange={e => setNewListTitle(e.target.value)}
            placeholder="New list title..."
            onKeyDown={e => e.key === 'Enter' && createList()}
          />
          <button onClick={createList}>+</button>
        </div>
        <ul>
          {lists.map(list => (
            <li
              key={list.id}
              className={list.id === selectedListId ? 'selected' : ''}
              onClick={() => setSelectedListId(list.id)}
            >
              <span>{list.title}</span>
              <button className="delete-list-btn" onClick={(e) => { e.stopPropagation(); deleteList(list.id); }}>✕</button>
            </li>
          ))}
        </ul>
      </div>
      <div className="todo-main">
        {currentList ? (
          <>
            <h2 className="list-title">{currentList.title}</h2>
            <div className="add-item-row">
              <input
                value={newItemText}
                onChange={e => setNewItemText(e.target.value)}
                placeholder="Add a task..."
                onKeyDown={e => e.key === 'Enter' && addItem()}
              />
              <button onClick={addItem}>Add</button>
            </div>
            <ul className="todo-items">
              {currentList.items.map(item => (
                <li key={item.id} className={item.completed ? 'completed' : ''}>
                  <input type="checkbox" checked={item.completed} onChange={() => toggleItem(item)} />
                  <span>{item.text}</span>
                  <button className="delete-item-btn" onClick={() => deleteItem(item.id)}>🗑</button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="empty-message">Select a list or create one to get started.</p>
        )}
      </div>
    </div>
  );
}

export default TodoApp;