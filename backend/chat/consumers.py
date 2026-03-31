# backend/chat/consumers.py

import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from .models import Conversation, Message
from ai_engine.services import stream_jarvis_response
from ai_engine.memory import get_conversation_history
from integrations.skill_router import route_command          # new


class ChatConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        self.user = self.scope.get('user')
        if not self.user or isinstance(self.user, AnonymousUser):
            await self.close(code=4001)
            return
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        conv = await self.get_conversation()
        if not conv:
            await self.close(code=4004)
            return
        await self.accept()

    async def disconnect(self, close_code):
        pass

    async def receive(self, text_data):
        data    = json.loads(text_data)
        content = data.get('message', '').strip()
        if not content:
            return

        conv = await self.get_conversation()
        if not conv:
            return

        # Save user message
        await self.save_message(conv, 'user', content)
        await self.update_title(conv, content)

        # ── Try skill router first ─────────────────────────────────────────
        result = await database_sync_to_async(route_command)(self.user, content)

        if result and result.get('handled'):
            # Skill handled it — send reply directly, no streaming
            reply = result['reply']
            await self.send(json.dumps({'type': 'stream_start'}))
            await self.send(json.dumps({'type': 'stream_chunk', 'chunk': reply}))
            jarvis_msg = await self.save_message(conv, 'jarvis', reply)
            await self.send(json.dumps({
                'type': 'stream_end',
                'message': {
                    'id':         jarvis_msg.id,
                    'role':       'jarvis',
                    'content':    reply,
                    'created_at': jarvis_msg.created_at.isoformat(),
                }
            }))
            return

        # ── Fall through to Groq ───────────────────────────────────────────
        history      = await database_sync_to_async(get_conversation_history)(conv, limit=10)
        full_response = ''

        await self.send(json.dumps({'type': 'stream_start'}))

        for chunk in stream_jarvis_response(history, content):
            full_response += chunk
            await self.send(json.dumps({'type': 'stream_chunk', 'chunk': chunk}))

        jarvis_msg = await self.save_message(conv, 'jarvis', full_response)
        await self.send(json.dumps({
            'type': 'stream_end',
            'message': {
                'id':         jarvis_msg.id,
                'role':       'jarvis',
                'content':    full_response,
                'created_at': jarvis_msg.created_at.isoformat(),
            }
        }))

    @database_sync_to_async
    def get_conversation(self):
        try:
            return Conversation.objects.get(id=self.conversation_id, user=self.user)
        except Conversation.DoesNotExist:
            return None

    @database_sync_to_async
    def save_message(self, conv, role, content):
        return Message.objects.create(conversation=conv, role=role, content=content)

    @database_sync_to_async
    def update_title(self, conv, content):
        if conv.title == 'New conversation':
            conv.title = content[:60]
            conv.save()