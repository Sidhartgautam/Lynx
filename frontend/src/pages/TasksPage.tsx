// frontend/src/pages/TasksPage.tsx

import { useEffect, useState } from 'react'
import { getTasks, createTask, updateTask, deleteTask } from '../api/integrations'
import '../styles/dashboard.css'

interface Task {
  id: number; title: string; description: string
  priority: string; status: string; due_date: string | null
}

const STATUSES  = ['todo', 'in_progress', 'done']
const STATUS_LABELS: Record<string, string> = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' }

export default function TasksPage() {
  const [tasks, setTasks]     = useState<Task[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ title: '', description: '', priority: 'medium', due_date: '' })

  useEffect(() => { load() }, [])

  const load = () => getTasks().then(r => setTasks(r.data))

  const handleCreate = async () => {
    if (!form.title.trim()) return
    await createTask({ ...form, due_date: form.due_date || null })
    setForm({ title: '', description: '', priority: 'medium', due_date: '' })
    setShowForm(false)
    load()
  }

  const handleStatus = async (task: Task, status: string) => {
    await updateTask(task.id, { status })
    load()
  }

  const handleDelete = async (id: number) => {
    await deleteTask(id)
    load()
  }

  const tasksByStatus = (s: string) => tasks.filter(t => t.status === s)

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">TASK MANAGER</h1>
        <button className="btn" onClick={() => setShowForm(true)}>+ New Task</button>
      </div>

      {/* Kanban board */}
      <div className="grid-3">
        {STATUSES.map(s => (
          <div key={s}>
            <p className="section-title">{STATUS_LABELS[s]} ({tasksByStatus(s).length})</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {tasksByStatus(s).length === 0
                ? <div className="card"><p className="empty">Empty</p></div>
                : tasksByStatus(s).map(task => (
                  <div key={task.id} className="card" style={{ gap: '0.5rem', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '0.85rem', flex: 1 }}>{task.title}</span>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(task.id)}>✕</button>
                    </div>
                    {task.description && (
                      <p style={{ fontSize: '0.75rem', color: '#475569' }}>{task.description}</p>
                    )}
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                      {task.due_date && (
                        <span className="badge badge-todo">
                          {new Date(task.due_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    {/* Status buttons */}
                    <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.25rem' }}>
                      {STATUSES.filter(st => st !== task.status).map(st => (
                        <button key={st} className="btn btn-sm btn-ghost"
                          onClick={() => handleStatus(task, st)}>
                          → {STATUS_LABELS[st]}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        ))}
      </div>

      {/* Create modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>NEW TASK</h2>
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                placeholder="Task title" autoFocus />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                placeholder="Optional description" rows={2} />
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="form-group">
              <label>Due date (optional)</label>
              <input type="datetime-local" value={form.due_date}
                onChange={e => setForm({...form, due_date: e.target.value})} />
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