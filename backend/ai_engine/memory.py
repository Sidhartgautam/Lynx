# backend/ai_engine/memory.py

from chat.models import Message

def get_conversation_history(conversation, limit: int = 10) -> list[dict]:
    """
    Fetch the last `limit` messages from a conversation and format
    them into the role/content format Groq expects.

    Jarvis messages are mapped to 'assistant' role since that's what
    the OpenAI-compatible API expects.
    """
    messages = (
        Message.objects
        .filter(conversation=conversation)
        .order_by('-created_at')[:limit]
    )

    # Reverse so oldest is first (chronological order for the LLM)
    messages = list(reversed(messages))

    history = []
    for msg in messages:
        role = 'assistant' if msg.role == 'jarvis' else 'user'
        history.append({
            'role':    role,
            'content': msg.content,
        })

    return history