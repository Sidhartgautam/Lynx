# backend/integrations/serializers.py

from rest_framework import serializers
from .models import Task, Reminder, Note, Expense, Goal, Notification, AutomationRule


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Task
        fields = ('id', 'title', 'description', 'priority', 'status',
                  'due_date', 'created_at', 'updated_at')


class ReminderSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Reminder
        fields = ('id', 'title', 'description', 'remind_at', 'is_sent', 'created_at')


class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Note
        fields = ('id', 'title', 'content', 'tags', 'created_at', 'updated_at')


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Expense
        fields = ('id', 'title', 'amount', 'category', 'date', 'note', 'created_at')


class GoalSerializer(serializers.ModelSerializer):
    percentage = serializers.ReadOnlyField()

    class Meta:
        model  = Goal
        fields = ('id', 'title', 'description', 'target', 'progress',
                  'percentage', 'status', 'deadline', 'created_at', 'updated_at')


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Notification
        fields = ('id', 'title', 'message', 'notif_type', 'is_read', 'created_at')


class AutomationRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model  = AutomationRule
        fields = ('id', 'name', 'trigger', 'action', 'action_data', 'is_active', 'created_at')