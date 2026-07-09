import { useEffect, useState, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { Image } from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import axios from 'axios';
import './NoteEditor.css';

const NoteEditor = ({ noteId, isNew, onSaved }) => {
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      Image.configure({ allowBase64: false }),
      Placeholder.configure({ placeholder: 'Start writing your note...' }),
    ],
    content: '',
  });

  useEffect(() => {
    if (noteId && !isNew) {
      axios.get(`http://localhost:5000/api/notes/${noteId}`)
        .then(res => {
          setTitle(res.data.title);
          editor?.commands.setContent(res.data.content || '');
        })
        .catch(err => console.error(err));
    } else if (isNew) {
      setTitle('');
      editor?.commands.setContent('');
    }
  }, [noteId, isNew, editor]);

  const saveNote = useCallback(async () => {
    if (!editor) return;
    const content = editor.getHTML();
    const payload = { title: title || 'Untitled', content };
    setSaving(true);
    try {
      if (isNew) {
        await axios.post('http://localhost:5000/api/notes', payload);
      } else if (noteId) {
        await axios.put(`http://localhost:5000/api/notes/${noteId}`, payload);
      }
      onSaved && onSaved();
    } catch (err) {
      alert('Failed to save note');
    } finally {
      setSaving(false);
    }
  }, [editor, title, isNew, noteId, onSaved]);

  if (!editor) return null;

  const addImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async () => {
      if (input.files?.length) {
        const file = input.files[0];
        const formData = new FormData();
        formData.append('image', file);
        try {
          const res = await axios.post('http://localhost:5000/api/upload', formData);
          editor.chain().focus().setImage({ src: `http://localhost:5000${res.data.url}` }).run();
        } catch (err) {
          alert('Image upload failed');
        }
      }
    };
    input.click();
  };

  const addTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  return (
    <div className="editor-container">
      <input
        type="text"
        className="note-title-input"
        placeholder="Note title..."
        value={title}
        onChange={e => setTitle(e.target.value)}
      />

      <div className="toolbar">
        <button onClick={() => editor.chain().focus().toggleBold().run()} className={editor.isActive('bold') ? 'active' : ''}><b>B</b></button>
        <button onClick={() => editor.chain().focus().toggleItalic().run()} className={editor.isActive('italic') ? 'active' : ''}><i>I</i></button>
        <button onClick={() => editor.chain().focus().toggleUnderline().run()} className={editor.isActive('underline') ? 'active' : ''}><u>U</u></button>
        <button onClick={() => editor.chain().focus().toggleStrike().run()} className={editor.isActive('strike') ? 'active' : ''}><s>S</s></button>

        <span className="divider" />

        <button onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={editor.isActive('heading', { level: 1 }) ? 'active' : ''}>H1</button>
        <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={editor.isActive('heading', { level: 2 }) ? 'active' : ''}>H2</button>
        <button onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={editor.isActive('heading', { level: 3 }) ? 'active' : ''}>H3</button>
        <button onClick={() => editor.chain().focus().setParagraph().run()} className={editor.isActive('paragraph') ? 'active' : ''}>Aa</button>
        <button onClick={() => editor.chain().focus().toggleBlockquote().run()} className={editor.isActive('blockquote') ? 'active' : ''}>&ldquo;</button>

        <span className="divider" />

        <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={editor.isActive('bulletList') ? 'active' : ''}>• List</button>
        <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className={editor.isActive('orderedList') ? 'active' : ''}>1. List</button>
        <button onClick={() => editor.chain().focus().sinkListItem('listItem').run()}>↳ Indent</button>
        <button onClick={() => editor.chain().focus().liftListItem('listItem').run()}>↲ Outdent</button>

        <span className="divider" />

        <button onClick={() => editor.chain().focus().setTextAlign('left').run()} className={editor.isActive({ textAlign: 'left' }) ? 'active' : ''}>⫷</button>
        <button onClick={() => editor.chain().focus().setTextAlign('center').run()} className={editor.isActive({ textAlign: 'center' }) ? 'active' : ''}>⬤</button>
        <button onClick={() => editor.chain().focus().setTextAlign('right').run()} className={editor.isActive({ textAlign: 'right' }) ? 'active' : ''}>⫸</button>

        <span className="divider" />

        <button onClick={() => editor.chain().focus().setHorizontalRule().run()}>―</button>
        <button onClick={addImage}>🖼 Image</button>
        <button onClick={addTable}>⊞ Table</button>

        <span className="divider" />

        <button onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>↩ Undo</button>
        <button onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>↪ Redo</button>

        <button className="save-btn" onClick={saveNote} disabled={saving}>
          {saving ? 'Saving...' : 'Save Note'}
        </button>
      </div>

      <EditorContent editor={editor} className="editor-content" />
    </div>
  );
};

export default NoteEditor;