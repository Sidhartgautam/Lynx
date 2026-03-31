# backend/chat/urls.py

from django.urls import path
from .views import ConversationListView, ConversationDetailView, MessageView

urlpatterns = [
    path('',ConversationListView.as_view(),name='conversations'),
    path('<int:pk>/',ConversationDetailView.as_view(),name='conversation_detail'),
    path('<int:pk>/message/',MessageView.as_view(),name='send_message'),
]