// frontend/src/pages/DashboardPage.tsx

import { useEffect, useState } from 'react'
import { getDashboard } from '../api/integrations'
import '../styles/dashboard.css'

export default function DashboardPage() {
  const [data, setData]     = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboard()
      .then(res => setData(res.data))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page"><p className="empty">Loading briefing...</p></div>
  if (!data)   return <div className="page"><p className="empty">No data available.</p></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">DAILY BRIEFING</h1>
        <span style={{ fontSize: '0.72rem', color: '#475569' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>

      {/* Stats row */}
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <span className="stat-label">Pending tasks</span>
          <span className="stat-value">{data.tasks.total - data.tasks.done}</span>
          <span className="stat-sub">{data.tasks.done} completed</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Reminders</span>
          <span className="stat-value">{data.reminders.upcoming.length}</span>
          <span className="stat-sub">next 24 hours</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Monthly spend</span>
          <span className="stat-value" style={{ fontSize: '1.3rem' }}>
            ${Number(data.expenses.monthly_total).toFixed(2)}
          </span>
          <span className="stat-sub">this month</span>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {/* Tasks due today */}
        <div className="card">
          <p className="section-title">Due today</p>
          {data.tasks.due_today.length === 0
            ? <p className="empty">Nothing due today</p>
            : data.tasks.due_today.map((t: any) => (
              <div key={t.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid #1e293b', fontSize: '0.82rem' }}>
                <span className={`badge badge-${t.priority}`}>{t.priority}</span>
                <span style={{ marginLeft: '0.5rem' }}>{t.title}</span>
              </div>
            ))
          }
        </div>

        {/* Upcoming reminders */}
        <div className="card">
          <p className="section-title">Upcoming reminders</p>
          {data.reminders.upcoming.length === 0
            ? <p className="empty">No upcoming reminders</p>
            : data.reminders.upcoming.map((r: any) => (
              <div key={r.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid #1e293b', fontSize: '0.82rem' }}>
                <div style={{ color: '#38bdf8', fontSize: '0.72rem' }}>
                  {new Date(r.remind_at).toLocaleTimeString()}
                </div>
                <div>{r.title}</div>
              </div>
            ))
          }
        </div>
      </div>

      {/* Active goals */}
      <div className="card">
        <p className="section-title">Active goals</p>
        {data.goals.active.length === 0
          ? <p className="empty">No active goals</p>
          : data.goals.active.map((g: any) => (
            <div key={g.id} style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.4rem' }}>
                <span>{g.title}</span>
                <span style={{ color: '#38bdf8' }}>{g.percentage}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${g.percentage}%` }} />
              </div>
            </div>
          ))
        }
      </div>
    </div>
  )
}