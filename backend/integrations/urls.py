# backend/integrations/urls.py

from django.urls import path
from .views import (
    TaskListView, TaskDetailView,
    ReminderListView, ReminderDetailView,
    NoteListView, NoteDetailView,
    ExpenseListView, ExpenseDetailView,
    GoalListView, GoalDetailView,
    NotificationListView, NotificationDetailView, NotificationMarkAllReadView,
    AutomationRuleListView, AutomationRuleDetailView,
    DashboardView,
)

urlpatterns = [
    # Dashboard
    path('dashboard/',                    DashboardView.as_view(),              name='dashboard'),

    # Tasks
    path('tasks/',                        TaskListView.as_view(),                name='task_list'),
    path('tasks/<int:pk>/',               TaskDetailView.as_view(),              name='task_detail'),

    # Reminders
    path('reminders/',                    ReminderListView.as_view(),            name='reminder_list'),
    path('reminders/<int:pk>/',           ReminderDetailView.as_view(),          name='reminder_detail'),

    # Notes
    path('notes/',                        NoteListView.as_view(),                name='note_list'),
    path('notes/<int:pk>/',               NoteDetailView.as_view(),              name='note_detail'),

    # Expenses
    path('expenses/',                     ExpenseListView.as_view(),             name='expense_list'),
    path('expenses/<int:pk>/',            ExpenseDetailView.as_view(),           name='expense_detail'),

    # Goals
    path('goals/',                        GoalListView.as_view(),                name='goal_list'),
    path('goals/<int:pk>/',               GoalDetailView.as_view(),              name='goal_detail'),

    # Notifications
    path('notifications/',                NotificationListView.as_view(),        name='notification_list'),
    path('notifications/<int:pk>/',       NotificationDetailView.as_view(),      name='notification_detail'),
    path('notifications/mark-all-read/',  NotificationMarkAllReadView.as_view(), name='notification_mark_all'),

    # Automation
    path('automation/',                   AutomationRuleListView.as_view(),      name='automation_list'),
    path('automation/<int:pk>/',          AutomationRuleDetailView.as_view(),    name='automation_detail'),
]