# backend/integrations/skill_router.py

import re
from django.utils import timezone
from datetime import timedelta


def route_command(user, message: str) -> dict | None:
    """
    Detect if the user's message is a command for a skill.
    Returns a dict with 'handled' True and a 'reply' if skill handled it,
    or None to let Groq handle it normally.
    """
    msg = message.lower().strip()

    # ── Tasks ──────────────────────────────────────────────────────────────
    if any(msg.startswith(p) for p in ['add task', 'create task', 'new task']):
        title = re.sub(r'^(add|create|new) task\s*', '', msg, flags=re.IGNORECASE).strip()
        if title:
            from .models import Task
            task = Task.objects.create(user=user, title=title)
            return {
                'handled': True,
                'reply': f"Task created, sir: **{task.title}**. I've added it to your task list."
            }

    if any(p in msg for p in ['show tasks', 'list tasks', 'my tasks', 'what are my tasks']):
        from .models import Task
        tasks = Task.objects.filter(user=user).exclude(status='done')[:5]
        if not tasks:
            return {'handled': True, 'reply': "You have no pending tasks, sir."}
        task_list = '\n'.join([f"• [{t.priority.upper()}] {t.title}" for t in tasks])
        return {'handled': True, 'reply': f"Your pending tasks, sir:\n\n{task_list}"}

    # ── Reminders ──────────────────────────────────────────────────────────
    if any(msg.startswith(p) for p in ['remind me', 'set reminder', 'add reminder']):
        # Pattern: "remind me to <title> in <N> minutes/hours"
        match = re.search(
            r'(?:remind me to|remind me|set reminder|add reminder)\s+(.+?)\s+in\s+(\d+)\s+(minute|minutes|hour|hours)',
            msg, re.IGNORECASE
        )
        if match:
            title    = match.group(1).strip()
            amount   = int(match.group(2))
            unit     = match.group(3).lower()
            delta    = timedelta(minutes=amount) if 'minute' in unit else timedelta(hours=amount)
            remind_at = timezone.now() + delta

            from .models import Reminder
            from .tasks import send_reminder
            reminder = Reminder.objects.create(
                user=user, title=title, remind_at=remind_at
            )
            send_reminder.apply_async(args=[reminder.id], countdown=int(delta.total_seconds()))
            return {
                'handled': True,
                'reply': f"Reminder set, sir. I'll notify you to **{title}** in {amount} {unit}."
            }

    if any(p in msg for p in ['show reminders', 'my reminders', 'list reminders']):
        from .models import Reminder
        reminders = Reminder.objects.filter(user=user, is_sent=False)[:5]
        if not reminders:
            return {'handled': True, 'reply': "You have no upcoming reminders, sir."}
        r_list = '\n'.join([f"• {r.title} — {r.remind_at.strftime('%b %d, %H:%M')}" for r in reminders])
        return {'handled': True, 'reply': f"Your upcoming reminders:\n\n{r_list}"}

    # ── Notes ──────────────────────────────────────────────────────────────
    if any(msg.startswith(p) for p in ['add note', 'create note', 'note down', 'save note']):
        content = re.sub(
            r'^(add|create|note down|save) note\s*', '', message, flags=re.IGNORECASE
        ).strip()
        if content:
            from .models import Note
            note = Note.objects.create(user=user, title=content[:60], content=content)
            return {
                'handled': True,
                'reply': f"Note saved, sir: **{note.title}**"
            }

    if any(p in msg for p in ['show notes', 'my notes', 'list notes']):
        from .models import Note
        notes = Note.objects.filter(user=user)[:5]
        if not notes:
            return {'handled': True, 'reply': "You have no saved notes, sir."}
        n_list = '\n'.join([f"• {n.title}" for n in notes])
        return {'handled': True, 'reply': f"Your recent notes:\n\n{n_list}"}

    # ── Expenses ───────────────────────────────────────────────────────────
    # Pattern: "log expense <amount> on <title>" or "add expense 500 food"
    expense_match = re.search(
        r'(?:log|add|track) expense\s+(\d+(?:\.\d+)?)\s+(?:on\s+)?(.+)',
        msg, re.IGNORECASE
    )
    if expense_match:
        amount  = float(expense_match.group(1))
        title   = expense_match.group(2).strip()
        from .models import Expense
        from django.utils.timezone import now
        expense = Expense.objects.create(
            user=user, title=title, amount=amount,
            category='other', date=now().date()
        )
        return {
            'handled': True,
            'reply': f"Expense logged, sir. **{title}** for **{amount}** has been recorded."
        }

    if any(p in msg for p in ['show expenses', 'my expenses', 'spending']):
        from .models import Expense
        from django.db.models import Sum
        total = Expense.objects.filter(user=user).aggregate(
            total=Sum('amount')
        )['total'] or 0
        recent = Expense.objects.filter(user=user)[:5]
        e_list = '\n'.join([f"• {e.title} — {e.amount}" for e in recent])
        return {
            'handled': True,
            'reply': f"Total expenses: **{total}**\n\nRecent:\n{e_list}"
        }

    # ── Goals ──────────────────────────────────────────────────────────────
    if any(msg.startswith(p) for p in ['add goal', 'create goal', 'new goal', 'set goal']):
        title = re.sub(
            r'^(add|create|new|set) goal\s*', '', message, flags=re.IGNORECASE
        ).strip()
        if title:
            from .models import Goal
            goal = Goal.objects.create(user=user, title=title)
            return {
                'handled': True,
                'reply': f"Goal set, sir: **{goal.title}**. I'll help you track your progress."
            }

    if any(p in msg for p in ['show goals', 'my goals', 'list goals']):
        from .models import Goal
        goals = Goal.objects.filter(user=user, status='active')[:5]
        if not goals:
            return {'handled': True, 'reply': "You have no active goals, sir."}
        g_list = '\n'.join([f"• {g.title} — {g.percentage}%" for g in goals])
        return {'handled': True, 'reply': f"Your active goals:\n\n{g_list}"}

    # ── Dashboard ──────────────────────────────────────────────────────────
    if any(p in msg for p in ['dashboard', 'daily summary', 'what\'s on today', "what's on today"]):
        from .models import Task, Reminder, Goal, Notification
        from django.utils.timezone import now

        tasks_pending  = Task.objects.filter(user=user).exclude(status='done').count()
        reminders_due  = Reminder.objects.filter(user=user, is_sent=False).count()
        goals_active   = Goal.objects.filter(user=user, status='active').count()
        notifs_unread  = Notification.objects.filter(user=user, is_read=False).count()

        return {
            'handled': True,
            'reply': (
                f"Good day. Here's your daily briefing:\n\n"
                f"• **{tasks_pending}** pending tasks\n"
                f"• **{reminders_due}** upcoming reminders\n"
                f"• **{goals_active}** active goals\n"
                f"• **{notifs_unread}** unread notifications\n\n"
                f"How shall we proceed?"
            )
        }

    # Not a command — let Groq handle it
    return None