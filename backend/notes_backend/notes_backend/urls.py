# notes_backend/urls.py

from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    # Include the API routes from the notes app under the 'api/' prefix
    path('api/', include('notes.urls')), 
]