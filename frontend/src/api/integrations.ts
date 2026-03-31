// frontend/src/api/integrations.ts

import client from './client'

// Dashboard
export const getDashboard = () => client.get('/integrations/dashboard/')

// Tasks
export const getTasks       = ()         => client.get('/integrations/tasks/')
export const createTask     = (data: any) => client.post('/integrations/tasks/', data)
export const updateTask     = (id: number, data: any) => client.patch(`/integrations/tasks/${id}/`, data)
export const deleteTask     = (id: number) => client.delete(`/integrations/tasks/${id}/`)

// Reminders
export const getReminders   = ()         => client.get('/integrations/reminders/')
export const createReminder = (data: any) => client.post('/integrations/reminders/', data)
export const deleteReminder = (id: number) => client.delete(`/integrations/reminders/${id}/`)

// Notes
export const getNotes       = ()         => client.get('/integrations/notes/')
export const createNote     = (data: any) => client.post('/integrations/notes/', data)
export const updateNote     = (id: number, data: any) => client.patch(`/integrations/notes/${id}/`, data)
export const deleteNote     = (id: number) => client.delete(`/integrations/notes/${id}/`)

// Expenses
export const getExpenses    = ()         => client.get('/integrations/expenses/')
export const createExpense  = (data: any) => client.post('/integrations/expenses/', data)
export const deleteExpense  = (id: number) => client.delete(`/integrations/expenses/${id}/`)

// Goals
export const getGoals       = ()         => client.get('/integrations/goals/')
export const createGoal     = (data: any) => client.post('/integrations/goals/', data)
export const updateGoal     = (id: number, data: any) => client.patch(`/integrations/goals/${id}/`, data)
export const deleteGoal     = (id: number) => client.delete(`/integrations/goals/${id}/`)

// Notifications
export const getNotifications  = ()          => client.get('/integrations/notifications/')
export const markNotifRead     = (id: number) => client.patch(`/integrations/notifications/${id}/`, {})
export const markAllNotifsRead = ()           => client.post('/integrations/notifications/mark-all-read/')
export const deleteNotif       = (id: number) => client.delete(`/integrations/notifications/${id}/`)

// Automation
export const getAutomationRules  = ()         => client.get('/integrations/automation/')
export const createAutomationRule = (data: any) => client.post('/integrations/automation/', data)
export const updateAutomationRule = (id: number, data: any) => client.patch(`/integrations/automation/${id}/`, data)
export const deleteAutomationRule = (id: number) => client.delete(`/integrations/automation/${id}/`)