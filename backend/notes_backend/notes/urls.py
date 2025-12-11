# notes/urls.py

from rest_framework.routers import DefaultRouter
from .views import NoteViewSet

# Create a router instance
router = DefaultRouter()
# Register the NoteViewSet with the base URL 'notes'
# This creates routes like /notes/, /notes/1/, etc.
router.register(r'notes', NoteViewSet, basename='note')

urlpatterns = router.urls