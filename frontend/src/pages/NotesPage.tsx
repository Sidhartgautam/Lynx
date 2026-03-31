// frontend/src/pages/NotesPage.tsx

import { useEffect, useState } from 'react'
import { getNotes, createNote, updateNote, deleteNote } from '../api/integrations'
import '../styles/dashboard.css'

interface Note { id: number; title: string; content: string; tags: string; updated_at: string }

export default function NotesPage() {
  const [notes, setNotes]       = useState<Note[]>([])
  const [active, setActive]     = useState<Note | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ title: '', content: '', tags: '' })
  const [search, setSearch]     = useState('')

  useEffect(() => { load() }, [])

  const load = () => getNotes().then(r => setNotes(r.data))

  const handleCreate = async () => {
    if (!form.title.trim()) return
    await createNote(form)
    setForm({ title: '', content: '', tags: '' })
    setShowForm(false)
    load()
  }

  const handleSave = async () => {
    if (!active) return
    await updateNote(active.id, { title: active.title, content: active.content })
    load()
  }

  const handleDelete = async (id: number) => {
    await deleteNote(id)
    if (active?.id === id) setActive(null)
    load()
  }

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page" style={{ display: 'flex', gap: '1.5rem', height: '100%', padding: 0 }}>
      {/* Sidebar */}
      <div style={{ width: '260px', minWidth: '260px', borderRight: '1px solid #1e293b',
        padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 className="page-title">NOTES</h1>
          <button className="btn btn-sm" onClick={() => setShowForm(true)}>+</button>
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search notes..."
          style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px',
            color: '#e2e8f0', fontFamily: 'Courier New', fontSize: '0.8rem',
            padding: '0.5rem 0.75rem', outline: 'none' }} />
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {filtered.length === 0
            ? <p className="empty">No notes yet</p>
            : filtered.map(n => (
              <div key={n.id}
                onClick={() => setActive(n)}
                style={{ padding: '0.75rem', borderRadius: '8px', cursor: 'pointer',
                  background: active?.id === n.id ? '#1e3a5f' : '#111827',
                  border: `1px solid ${active?.id === n.id ? '#2563eb44' : '#1e293b'}` }}>
                <div style={{ fontSize: '0.82rem', marginBottom: '0.2rem' }}>{n.title}</div>
                <div style={{ fontSize: '0.7rem', color: '#475569' }}>
                  {new Date(n.updated_at).toLocaleDateString()}
                </div>
              </div>
            ))
          }
        </div>
      </div>

      {/* Editor */}
      <div style={{ flex: 1, padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {!active
          ? <div style={{ margin: 'auto', textAlign: 'center', opacity: 0.2 }}>
              <p>Select a note or create one</p>
            </div>
          : <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <input value={active.title}
                  onChange={e => setActive({...active, title: e.target.value})}
                  style={{ background: 'transparent', border: 'none', color: '#38bdf8',
                    fontFamily: 'Courier New', fontSize: '1rem', letterSpacing: '0.1em',
                    outline: 'none', flex: 1 }} />
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-sm" onClick={handleSave}>Save</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(active.id)}>Delete</button>
                </div>
              </div>
              <textarea value={active.content}
                onChange={e => setActive({...active, content: e.target.value})}
                style={{ flex: 1, background: '#111827', border: '1px solid #1e293b',
                  borderRadius: '8px', color: '#e2e8f0', fontFamily: 'Courier New',
                  fontSize: '0.88rem', lineHeight: '1.7', padding: '1rem',
                  resize: 'none', outline: 'none' }} />
            </>
        }
      </div>

      {/* Create modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>NEW NOTE</h2>
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                placeholder="Note title" autoFocus />
            </div>
            <div className="form-group">
              <label>Content</label>
              <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})}
                placeholder="Write your note..." rows={4} />
            </div>
            <div className="form-group">
              <label>Tags (comma separated)</label>
              <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})}
                placeholder="work, ideas, personal" />
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn" onClick={handleCreate}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}