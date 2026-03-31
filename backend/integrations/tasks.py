# backend/integrations/tasks.py

from celery import shared_task
from django.utils import timezone


@shared_task
def send_reminder(reminder_id):
    from .models import Reminder, Notification

    try:
        reminder = Reminder.objects.get(id=reminder_id)
    except Reminder.DoesNotExist:
        return

    if reminder.is_sent:
        return

    # Create in-app notification
    Notification.objects.create(
        user       = reminder.user,
        title      = f"Reminder: {reminder.title}",
        message    = reminder.description or reminder.title,
        notif_type = 'reminder',
    )

    reminder.is_sent = True
    reminder.save()