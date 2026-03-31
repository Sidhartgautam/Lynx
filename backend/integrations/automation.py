# backend/integrations/automation.py

def run_automation_rules(user, trigger: str, context: dict):
    """
    Check all active automation rules for this user matching the trigger
    and execute the associated action.
    """
    from .models import AutomationRule, Notification, Task, Note

    rules = AutomationRule.objects.filter(
        user=user,
        trigger=trigger,
        is_active=True
    )

    for rule in rules:
        data = rule.action_data or {}

        if rule.action == 'send_notification':
            Notification.objects.create(
                user       = user,
                title      = data.get('title', rule.name),
                message    = data.get('message', f"Automation rule '{rule.name}' triggered."),
                notif_type = 'automation',
            )

        elif rule.action == 'create_task':
            Task.objects.create(
                user     = user,
                title    = data.get('title', f"Auto task from: {rule.name}"),
                priority = data.get('priority', 'medium'),
            )

        elif rule.action == 'create_note':
            Note.objects.create(
                user    = user,
                title   = data.get('title', f"Auto note from: {rule.name}"),
                content = data.get('content', f"Triggered by: {trigger}\nContext: {context}"),
            )