# backend/config/urls.py

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('core.urls')),
    path('api/auth/',   include('users.urls')),
    path('api/chat/',   include('chat.urls')),
    path('api/ai/', include('ai_engine.urls')),
    path('api/integrations/', include('integrations.urls')),
]