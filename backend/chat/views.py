# backend/chat/views.py

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer
from ai_engine.services import get_jarvis_response
from ai_engine.memory import get_conversation_history


class ConversationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        convs = Conversation.objects.filter(user=request.user)
        return Response(ConversationSerializer(convs, many=True).data)

    def post(self, request):
        conv = Conversation.objects.create(user=request.user)
        return Response(ConversationSerializer(conv).data, status=status.HTTP_201_CREATED)


class ConversationDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk, user):
        try:
            return Conversation.objects.get(pk=pk, user=user)
        except Conversation.DoesNotExist:
            return None

    def get(self, request, pk):
        conv = self.get_object(pk, request.user)
        if not conv:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(ConversationSerializer(conv).data)

    def delete(self, request, pk):
        conv = self.get_object(pk, request.user)
        if not conv:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
        conv.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MessageView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            conv = Conversation.objects.get(pk=pk, user=request.user)
        except Conversation.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

        content = request.data.get('content', '').strip()
        if not content:
            return Response(
                {'error': 'content is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 1. Fetch conversation history BEFORE saving new message
        history = get_conversation_history(conv, limit=10)

        # 2. Save the user message
        user_msg = Message.objects.create(
            conversation=conv,
            role='user',
            content=content
        )

        # 3. Get real Jarvis response from Groq
        try:
            jarvis_reply = get_jarvis_response(history, content)
        except Exception as e:
            jarvis_reply = f"I'm experiencing a technical difficulty, sir. ({str(e)})"

        # 4. Save Jarvis reply
        jarvis_msg = Message.objects.create(
            conversation=conv,
            role='jarvis',
            content=jarvis_reply
        )

        # 5. Update conversation title from first user message
        if conv.title == 'New conversation':
            conv.title = content[:60]
            conv.save()

        return Response({
            'user_message':   MessageSerializer(user_msg).data,
            'jarvis_message': MessageSerializer(jarvis_msg).data,
        }, status=status.HTTP_201_CREATED)