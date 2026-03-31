# backend/integrations/views.py

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import Task, Reminder, Note, Expense, Goal, Notification, AutomationRule
from .serializers import (
    TaskSerializer, ReminderSerializer, NoteSerializer,
    ExpenseSerializer, GoalSerializer, NotificationSerializer,
    AutomationRuleSerializer,
)
from .automation import run_automation_rules


# ── Tasks ──────────────────────────────────────────────────────────────────

class TaskListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        tasks = Task.objects.filter(user=request.user)
        return Response(TaskSerializer(tasks, many=True).data)

    def post(self, request):
        serializer = TaskSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class TaskDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        task = get_object_or_404(Task, pk=pk, user=request.user)
        return Response(TaskSerializer(task).data)

    def patch(self, request, pk):
        task = get_object_or_404(Task, pk=pk, user=request.user)
        was_done = task.status == 'done'
        serializer = TaskSerializer(task, data=request.data, partial=True)
        if serializer.is_valid():
            updated = serializer.save()
            # Fire automation if task just got completed
            if not was_done and updated.status == 'done':
                run_automation_rules(request.user, 'task_completed', {
                    'task_title': updated.title
                })
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        task = get_object_or_404(Task, pk=pk, user=request.user)
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Reminders ──────────────────────────────────────────────────────────────

class ReminderListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        reminders = Reminder.objects.filter(user=request.user)
        return Response(ReminderSerializer(reminders, many=True).data)

    def post(self, request):
        serializer = ReminderSerializer(data=request.data)
        if serializer.is_valid():
            reminder = serializer.save(user=request.user)
            # Schedule the Celery task
            from .tasks import send_reminder
            from django.utils import timezone
            delay = (reminder.remind_at - timezone.now()).total_seconds()
            if delay > 0:
                send_reminder.apply_async(
                    args=[reminder.id],
                    countdown=int(delay)
                )
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ReminderDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        reminder = get_object_or_404(Reminder, pk=pk, user=request.user)
        reminder.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Notes ──────────────────────────────────────────────────────────────────

class NoteListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notes = Note.objects.filter(user=request.user)
        return Response(NoteSerializer(notes, many=True).data)

    def post(self, request):
        serializer = NoteSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class NoteDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        note = get_object_or_404(Note, pk=pk, user=request.user)
        return Response(NoteSerializer(note).data)

    def patch(self, request, pk):
        note = get_object_or_404(Note, pk=pk, user=request.user)
        serializer = NoteSerializer(note, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        note = get_object_or_404(Note, pk=pk, user=request.user)
        note.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Expenses ───────────────────────────────────────────────────────────────

class ExpenseListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        expenses = Expense.objects.filter(user=request.user)
        return Response(ExpenseSerializer(expenses, many=True).data)

    def post(self, request):
        serializer = ExpenseSerializer(data=request.data)
        if serializer.is_valid():
            expense = serializer.save(user=request.user)
            run_automation_rules(request.user, 'expense_logged', {
                'amount':   str(expense.amount),
                'category': expense.category,
            })
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ExpenseDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        expense = get_object_or_404(Expense, pk=pk, user=request.user)
        expense.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Goals ──────────────────────────────────────────────────────────────────

class GoalListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        goals = Goal.objects.filter(user=request.user)
        return Response(GoalSerializer(goals, many=True).data)

    def post(self, request):
        serializer = GoalSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class GoalDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        goal = get_object_or_404(Goal, pk=pk, user=request.user)
        was_completed = goal.status == 'completed'
        serializer = GoalSerializer(goal, data=request.data, partial=True)
        if serializer.is_valid():
            updated = serializer.save()
            if not was_completed and updated.status == 'completed':
                run_automation_rules(request.user, 'goal_completed', {
                    'goal_title': updated.title
                })
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        goal = get_object_or_404(Goal, pk=pk, user=request.user)
        goal.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Notifications ──────────────────────────────────────────────────────────

class NotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifs = Notification.objects.filter(user=request.user)
        return Response(NotificationSerializer(notifs, many=True).data)


class NotificationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        notif = get_object_or_404(Notification, pk=pk, user=request.user)
        notif.is_read = True
        notif.save()
        return Response(NotificationSerializer(notif).data)

    def delete(self, request, pk):
        notif = get_object_or_404(Notification, pk=pk, user=request.user)
        notif.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class NotificationMarkAllReadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({'status': 'all marked as read'})


# ── Automation Rules ───────────────────────────────────────────────────────

class AutomationRuleListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        rules = AutomationRule.objects.filter(user=request.user)
        return Response(AutomationRuleSerializer(rules, many=True).data)

    def post(self, request):
        serializer = AutomationRuleSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class AutomationRuleDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        rule = get_object_or_404(AutomationRule, pk=pk, user=request.user)
        serializer = AutomationRuleSerializer(rule, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        rule = get_object_or_404(AutomationRule, pk=pk, user=request.user)
        rule.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ── Dashboard ──────────────────────────────────────────────────────────────

class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from django.utils import timezone
        from django.db.models import Sum
        import datetime

        user  = request.user
        today = timezone.now().date()

        # Tasks summary
        tasks_total     = Task.objects.filter(user=user).count()
        tasks_done      = Task.objects.filter(user=user, status='done').count()
        tasks_due_today = Task.objects.filter(
            user=user, due_date__date=today
        ).exclude(status='done')

        # Upcoming reminders (next 24 hours)
        upcoming_reminders = Reminder.objects.filter(
            user=user,
            is_sent=False,
            remind_at__gte=timezone.now(),
            remind_at__lte=timezone.now() + datetime.timedelta(hours=24)
        )

        # Active goals
        active_goals = Goal.objects.filter(user=user, status='active')

        # Expenses this month
        month_start = today.replace(day=1)
        monthly_expenses = Expense.objects.filter(
            user=user, date__gte=month_start
        ).aggregate(total=Sum('amount'))['total'] or 0

        # Unread notifications
        unread_count = Notification.objects.filter(user=user, is_read=False).count()

        return Response({
            'tasks': {
                'total':     tasks_total,
                'done':      tasks_done,
                'due_today': TaskSerializer(tasks_due_today, many=True).data,
            },
            'reminders': {
                'upcoming': ReminderSerializer(upcoming_reminders, many=True).data,
            },
            'goals': {
                'active': GoalSerializer(active_goals, many=True).data,
            },
            'expenses': {
                'monthly_total': float(monthly_expenses),
            },
            'notifications': {
                'unread_count': unread_count,
            },
        })