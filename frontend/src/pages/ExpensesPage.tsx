// frontend/src/pages/ExpensesPage.tsx

import { useEffect, useState } from 'react'
import { getExpenses, createExpense, deleteExpense } from '../api/integrations'
import '../styles/dashboard.css'

interface Expense { id: number; title: string; amount: string; category: string; date: string; note: string }

const CATEGORIES = ['food','transport','entertainment','health','shopping','utilities','other']

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm]         = useState({ title: '', amount: '', category: 'other', date: '', note: '' })

  useEffect(() => { load() }, [])

  const load = () => getExpenses().then(r => setExpenses(r.data))

  const handleCreate = async () => {
    if (!form.title.trim() || !form.amount || !form.date) return
    await createExpense(form)
    setForm({ title: '', amount: '', category: 'other', date: '', note: '' })
    setShowForm(false)
    load()
  }

  const handleDelete = async (id: number) => {
    await deleteExpense(id)
    load()
  }

  const total = expenses.reduce((s, e) => s + parseFloat(e.amount), 0)

  // Group by category
  const byCategory: Record<string, number> = {}
  expenses.forEach(e => {
    byCategory[e.category] = (byCategory[e.category] || 0) + parseFloat(e.amount)
  })

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">EXPENSE TRACKER</h1>
        <button className="btn" onClick={() => setShowForm(true)}>+ Log Expense</button>
      </div>

      {/* Summary */}
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <span className="stat-label">Total logged</span>
          <span className="stat-value">${total.toFixed(2)}</span>
          <span className="stat-sub">{expenses.length} transactions</span>
        </div>
        <div className="card">
          <p className="section-title">By category</p>
          {Object.entries(byCategory).map(([cat, amt]) => (
            <div key={cat} style={{ display: 'flex', justifyContent: 'space-between',
              fontSize: '0.8rem', padding: '0.3rem 0', borderBottom: '1px solid #1e293b' }}>
              <span style={{ textTransform: 'capitalize', color: '#94a3b8' }}>{cat}</span>
              <span style={{ color: '#38bdf8' }}>${(amt as number).toFixed(2)}</span>
            </div>
          ))}
          {Object.keys(byCategory).length === 0 && <p className="empty">No data</p>}
        </div>
      </div>

      {/* Expense list */}
      <div className="card">
        <p className="section-title">All transactions</p>
        {expenses.length === 0
          ? <p className="empty">No expenses logged yet</p>
          : expenses.map(e => (
            <div key={e.id} style={{ display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #1e293b' }}>
              <div>
                <div style={{ fontSize: '0.85rem' }}>{e.title}</div>
                <div style={{ fontSize: '0.7rem', color: '#475569' }}>
                  <span style={{ textTransform: 'capitalize' }}>{e.category}</span>
                  {' · '}{new Date(e.date).toLocaleDateString()}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ color: '#38bdf8', fontSize: '0.9rem' }}>${parseFloat(e.amount).toFixed(2)}</span>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(e.id)}>✕</button>
              </div>
            </div>
          ))
        }
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>LOG EXPENSE</h2>
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                placeholder="e.g. Lunch, Uber" autoFocus />
            </div>
            <div className="form-group">
              <label>Amount</label>
              <input type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
                placeholder="0.00" />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Note (optional)</label>
              <input value={form.note} onChange={e => setForm({...form, note: e.target.value})}
                placeholder="Any extra details" />
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn" onClick={handleCreate}>Log</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}