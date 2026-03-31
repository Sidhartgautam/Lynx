// frontend/src/components/NotificationBell.tsx

import { useEffect, useState, useRef } from 'react'
import { getNotifications, markNotifRead, markAllNotifsRead, deleteNotif } from '../api/integrations'

interface Notif { id: number; title: string; message: string; notif_type: string; is_read: boolean; created_at: string }

export default function NotificationBell() {
  const [notifs, setNotifs]   = useState<Notif[]>([])
  const [open, setOpen]       = useState(false)
  const ref                   = useRef<HTMLDivElement>(null)
  const unread                = notifs.filter(n => !n.is_read).length

  useEffect(() => {
    load()
    const interval = setInterval(load, 30000)   // poll every 30s
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const load = () => getNotifications().then(r => setNotifs(r.data))

  const handleRead = async (id: number) => {
    await markNotifRead(id)
    load()
  }

  const handleMarkAll = async () => {
    await markAllNotifsRead()
    load()
  }

  const handleDelete = async (id: number) => {
    await deleteNotif(id)
    load()
  }

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{
        background: 'none', border: '1px solid #1e293b', borderRadius: '8px',
        color: unread > 0 ? '#38bdf8' : '#475569', cursor: 'pointer',
        fontSize: '1rem', padding: '0.3rem 0.6rem', position: 'relative',
        transition: 'all 0.2s'
      }}>
        🔔
        {unread > 0 && (
          <span style={{
            position: 'absolute', top: '-6px', right: '-6px',
            background: '#dc2626', borderRadius: '99px', color: '#fff',
            fontSize: '0.6rem', fontFamily: 'Courier New', minWidth: '16px',
            padding: '1px 4px', textAlign: 'center'
          }}>{unread}</span>
        )}
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: '110%', width: '300px',
          background: '#111827', border: '1px solid #1e293b', borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)', zIndex: 200,
          maxHeight: '400px', display: 'flex', flexDirection: 'column'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '0.75rem 1rem', borderBottom: '1px solid #1e293b' }}>
            <span style={{ fontSize: '0.7rem', letterSpacing: '0.15em', color: '#475569' }}>
              NOTIFICATIONS
            </span>
            {unread > 0 && (
              <button onClick={handleMarkAll} style={{
                background: 'none', border: 'none', color: '#38bdf8',
                cursor: 'pointer', fontSize: '0.7rem', fontFamily: 'Courier New'
              }}>Mark all read</button>
            )}
          </div>

          <div style={{ overflowY: 'auto', flex: 1 }}>
            {notifs.length === 0
              ? <p style={{ textAlign: 'center', color: '#334155', fontSize: '0.8rem', padding: '1.5rem' }}>
                  No notifications
                </p>
              : notifs.map(n => (
                <div key={n.id} onClick={() => handleRead(n.id)} style={{
                  padding: '0.75rem 1rem', borderBottom: '1px solid #0f172a',
                  cursor: 'pointer', opacity: n.is_read ? 0.5 : 1,
                  background: n.is_read ? 'transparent' : '#0f172a',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                  gap: '0.5rem'
                }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', marginBottom: '0.2rem' }}>{n.title}</div>
                    <div style={{ fontSize: '0.72rem', color: '#475569' }}>{n.message}</div>
                    <div style={{ fontSize: '0.65rem', color: '#334155', marginTop: '0.2rem' }}>
                      {new Date(n.created_at).toLocaleString()}
                    </div>
                  </div>
                  <button onClick={e => { e.stopPropagation(); handleDelete(n.id) }}
                    style={{ background: 'none', border: 'none', color: '#475569',
                      cursor: 'pointer', fontSize: '0.8rem', flexShrink: 0 }}>✕</button>
                </div>
              ))
            }
          </div>
        </div>
      )}
    </div>
  )
}