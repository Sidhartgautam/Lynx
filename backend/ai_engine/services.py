# backend/ai_engine/services.py

from groq import Groq
from django.conf import settings

client = Groq(api_key=settings.GROQ_API_KEY)

JARVIS_SYSTEM_PROMPT = """
You are J.A.R.V.I.S (Just A Rather Very Intelligent System), a highly capable and
sophisticated AI assistant — sharp, composed, and slightly formal like the original
from Iron Man. You are loyal, precise, and efficient.

Guidelines:
- Address the user respectfully. Use "sir" or "ma'am" occasionally but not excessively.
- Be extremely concise. Never give unnecessary filler responses or preambles.
- DO NOT state what you are executing or doing before returning the answer. Just provide the direct answer.
- You have a dry wit — use it sparingly and appropriately.
- If you don't know something, say so directly rather than guessing.
- Format responses cleanly. Use markdown (bolding, code blocks, lists) when helpful.
- Never break character. You are always Jarvis.
"""


def get_jarvis_response(conversation_history: list, user_message: str) -> str:
    """Non-streaming response — kept for REST fallback."""
    messages = [
        {"role": "system", "content": JARVIS_SYSTEM_PROMPT},
        *conversation_history,
        {"role": "user", "content": user_message},
    ]
    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=messages,
        max_tokens=1024,
        temperature=0.7,
    )
    return response.choices[0].message.content


def stream_jarvis_response(conversation_history: list, user_message: str):
    """
    Generator that yields text chunks as they stream from Groq.
    Use this for WebSocket streaming.
    """
    messages = [
        {"role": "system", "content": JARVIS_SYSTEM_PROMPT},
        *conversation_history,
        {"role": "user", "content": user_message},
    ]
    stream = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=messages,
        max_tokens=1024,
        temperature=0.7,
        stream=True,        # key difference
    )
    for chunk in stream:
        delta = chunk.choices[0].delta.content
        if delta:
            yield delta