# notes/urls.py

from rest_framework.routers import DefaultRouter
from django.urls import path # NEW IMPORT
from .views import NoteViewSet, predict_text # UPDATED IMPORT

router = DefaultRouter()
# Register the ViewSet, which handles /api/notes/, /api/notes/1/, /api/notes/1/summarize/, /api/notes/1/style/
router.register(r'notes', NoteViewSet, basename='note')

# Add the non-ViewSet URL path for prediction
urlpatterns = [
    # Maps to /api/predict/
    path('predict/', predict_text, name='predict_text'), 
    *router.urls # Includes all the ViewSet routes
]