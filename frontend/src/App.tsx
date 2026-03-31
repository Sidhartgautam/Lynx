// frontend/src/App.tsx

import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import LoginPage      from './pages/LoginPage'
import RegisterPage   from './pages/RegisterPage'
import ChatPage       from './pages/ChatPage'
import DashboardPage  from './pages/DashboardPage'
import TasksPage      from './pages/TasksPage'
import NotesPage      from './pages/NotesPage'
import ExpensesPage   from './pages/ExpensesPage'
import GoalsPage      from './pages/GoalsPage'
// import ProtectedRoute from './components/ProtectedRoute'
import NotificationBell from './components/NotificationBell'
import './styles/layout.css'

function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: '⬡' },
    { to: '/chat',      label: 'Chat',      icon: '◈' },
    { to: '/tasks',     label: 'Tasks',     icon: '◻' },
    { to: '/notes',     label: 'Notes',     icon: '◇' },
    { to: '/expenses',  label: 'Expenses',  icon: '◎' },
    { to: '/goals',     label: 'Goals',     icon: '◉' },
  ]

  return (
    <div className="app-layout">
      <aside className="app-sidebar">
        <div className="app-sidebar-logo">LYNX</div>
        <nav className="app-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) =>
              `app-nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="app-sidebar-footer">
          <NotificationBell />
          <span className="app-user">{user?.username}</span>
          <button className="app-logout" onClick={handleLogout}>Exit</button>
        </div>
      </aside>
      <main className="app-main">{children}</main>
    </div>
  )
}

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <AppLayout>{children}</AppLayout>
}

export default function App() {
  const loadFromStorage = useAuthStore(s => s.loadFromStorage)
  useEffect(() => { loadFromStorage() }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard" element={<ProtectedLayout><DashboardPage /></ProtectedLayout>} />
        <Route path="/chat"      element={<ProtectedLayout><ChatPage /></ProtectedLayout>} />
        <Route path="/tasks"     element={<ProtectedLayout><TasksPage /></ProtectedLayout>} />
        <Route path="/notes"     element={<ProtectedLayout><NotesPage /></ProtectedLayout>} />
        <Route path="/expenses"  element={<ProtectedLayout><ExpensesPage /></ProtectedLayout>} />
        <Route path="/goals"     element={<ProtectedLayout><GoalsPage /></ProtectedLayout>} />
        <Route path="*"          element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}