# backend/integrations/models.py

from django.db import models
from django.contrib.auth.models import User


class Task(models.Model):
    PRIORITY_CHOICES = [
        ('low',    'Low'),
        ('medium', 'Medium'),
        ('high',   'High'),
    ]
    STATUS_CHOICES = [
        ('todo',        'To Do'),
        ('in_progress', 'In Progress'),
        ('done',        'Done'),
    ]

    user       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tasks')
    title      = models.CharField(max_length=255)
    description= models.TextField(blank=True)
    priority   = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    status     = models.CharField(max_length=15, choices=STATUS_CHOICES,   default='todo')
    due_date   = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class Reminder(models.Model):
    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reminders')
    title       = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    remind_at   = models.DateTimeField()
    is_sent     = models.BooleanField(default=False)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['remind_at']

    def __str__(self):
        return f"{self.title} at {self.remind_at}"


class Note(models.Model):
    user       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notes')
    title      = models.CharField(max_length=255)
    content    = models.TextField()
    tags       = models.CharField(max_length=255, blank=True, help_text='Comma separated tags')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return self.title


class Expense(models.Model):
    CATEGORY_CHOICES = [
        ('food',          'Food'),
        ('transport',     'Transport'),
        ('entertainment', 'Entertainment'),
        ('health',        'Health'),
        ('shopping',      'Shopping'),
        ('utilities',     'Utilities'),
        ('other',         'Other'),
    ]

    user       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='expenses')
    title      = models.CharField(max_length=255)
    amount     = models.DecimalField(max_digits=10, decimal_places=2)
    category   = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    date       = models.DateField()
    note       = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return f"{self.title} — {self.amount}"


class Goal(models.Model):
    STATUS_CHOICES = [
        ('active',    'Active'),
        ('completed', 'Completed'),
        ('abandoned', 'Abandoned'),
    ]

    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='goals')
    title       = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    target      = models.PositiveIntegerField(default=100, help_text='Target value e.g. 100%')
    progress    = models.PositiveIntegerField(default=0,   help_text='Current progress')
    status      = models.CharField(max_length=15, choices=STATUS_CHOICES, default='active')
    deadline    = models.DateField(null=True, blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    @property
    def percentage(self):
        if self.target == 0:
            return 0
        return min(int((self.progress / self.target) * 100), 100)

    def __str__(self):
        return self.title


class Notification(models.Model):
    TYPE_CHOICES = [
        ('reminder',  'Reminder'),
        ('task',      'Task'),
        ('goal',      'Goal'),
        ('system',    'System'),
        ('automation','Automation'),
    ]

    user       = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title      = models.CharField(max_length=255)
    message    = models.TextField()
    notif_type = models.CharField(max_length=15, choices=TYPE_CHOICES, default='system')
    is_read    = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class AutomationRule(models.Model):
    TRIGGER_CHOICES = [
        ('task_completed',   'When a task is completed'),
        ('goal_completed',   'When a goal is completed'),
        ('reminder_fired',   'When a reminder fires'),
        ('expense_logged',   'When an expense is logged'),
    ]
    ACTION_CHOICES = [
        ('send_notification', 'Send a notification'),
        ('create_task',       'Create a new task'),
        ('create_note',       'Create a note'),
    ]

    user        = models.ForeignKey(User, on_delete=models.CASCADE, related_name='automation_rules')
    name        = models.CharField(max_length=255)
    trigger     = models.CharField(max_length=30, choices=TRIGGER_CHOICES)
    action      = models.CharField(max_length=30, choices=ACTION_CHOICES)
    action_data = models.JSONField(default=dict, help_text='Payload for the action')
    is_active   = models.BooleanField(default=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.name