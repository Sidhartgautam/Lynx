// frontend/src/pages/GoalsPage.tsx

import { useEffect, useState } from 'react'
import { getGoals, createGoal, updateGoal, deleteGoal } from '../api/integrations'
import '../styles/dashboard.css'

interface Goal {
  id: number; title: string; description: string
  target: number; progress: number; percentage: number
  status: string; deadline: string | null
}

export default function GoalsPage() {
  const [goals, setGoals]       = useState<Goal[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ title: '', description: '', target: '100', deadline: '' })

  useEffect(() => { load() }, [])

  const load = () => getGoals().then(r => setGoals(r.data))

  const handleCreate = async () => {
    if (!form.title.trim()) return
    await createGoal({ ...form, target: parseInt(form.target) || 100, deadline: form.deadline || null })
    setForm({ title: '', description: '', target: '100', deadline: '' })
    setShowForm(false)
    load()
  }

  const handleProgress = async (goal: Goal, delta: number) => {
    const newProgress = Math.min(Math.max(goal.progress + delta, 0), goal.target)
    await updateGoal(goal.id, { progress: newProgress })
    load()
  }

  const handleComplete = async (goal: Goal) => {
    await updateGoal(goal.id, { status: 'completed' })
    load()
  }

  const handleDelete = async (id: number) => {
    await deleteGoal(id)
    load()
  }

  const active    = goals.filter(g => g.status === 'active')
  const completed = goals.filter(g => g.status === 'completed')

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">GOAL TRACKER</h1>
        <button className="btn" onClick={() => setShowForm(true)}>+ New Goal</button>
      </div>

      {/* Active goals */}
      <p className="section-title">Active ({active.length})</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        {active.length === 0
          ? <div className="card"><p className="empty">No active goals. Set one!</p></div>
          : active.map(g => (
            <div key={g.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.9rem', marginBottom: '0.2rem' }}>{g.title}</div>
                  {g.description && <div style={{ fontSize: '0.72rem', color: '#475569' }}>{g.description}</div>}
                  {g.deadline && (
                    <div style={{ fontSize: '0.7rem', color: '#475569', marginTop: '0.2rem' }}>
                      Deadline: {new Date(g.deadline).toLocaleDateString()}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button className="btn btn-sm" onClick={() => handleComplete(g)}>✓ Done</button>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(g.id)}>✕</button>
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-fill" style={{ width: `${g.percentage}%` }} />
                </div>
                <span style={{ fontSize: '0.8rem', color: '#38bdf8', minWidth: '36px' }}>
                  {g.percentage}%
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button className="btn btn-sm btn-ghost" onClick={() => handleProgress(g, -10)}>-10</button>
                <button className="btn btn-sm btn-ghost" onClick={() => handleProgress(g, -1)}>-1</button>
                <button className="btn btn-sm" onClick={() => handleProgress(g, 1)}>+1</button>
                <button className="btn btn-sm" onClick={() => handleProgress(g, 10)}>+10</button>
                <span style={{ fontSize: '0.72rem', color: '#475569', marginLeft: 'auto', alignSelf: 'center' }}>
                  {g.progress} / {g.target}
                </span>
              </div>
            </div>
          ))
        }
      </div>

      {/* Completed goals */}
      {completed.length > 0 && (
        <>
          <p className="section-title">Completed ({completed.length})</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {completed.map(g => (
              <div key={g.id} className="card" style={{ display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', opacity: 0.6 }}>
                <span style={{ fontSize: '0.85rem' }}>✓ {g.title}</span>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(g.id)}>✕</button>
              </div>
            ))}
          </div>
        </>
      )}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>NEW GOAL</h2>
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                placeholder="e.g. Read 12 books" autoFocus />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                placeholder="Optional details" rows={2} />
            </div>
            <div className="form-group">
              <label>Target value</label>
              <input type="number" value={form.target} onChange={e => setForm({...form, target: e.target.value})}
                placeholder="100" />
            </div>
            <div className="form-group">
              <label>Deadline (optional)</label>
              <input type="date" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} />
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