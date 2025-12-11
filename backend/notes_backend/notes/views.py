# notes/views.py

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Note
from .serializers import NoteSerializer
from .ai_service import call_llama_summarize_api # <-- IMPORTED FROM THE NEW FILE
# Removed imports: from django.conf import settings, requests, json

# --- NOTE VIEWSET (DRF CRUD + AI Action) ---
class NoteViewSet(viewsets.ModelViewSet):
    """
    A ViewSet for viewing and editing Note instances, providing standard CRUD 
    and a custom action for Llama summarization.
    """
    queryset = Note.objects.all().order_by('-updated_at')
    serializer_class = NoteSerializer

    # Custom action: maps to /api/notes/{pk}/summarize/
    @action(detail=True, methods=['post'])
    def summarize(self, request, pk=None):
        """
        Custom action to request Llama summarization for a specific note.
        """
        try:
            note = self.get_object()
        except Note.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        # 1. Call the Llama API (Now imported from ai_service.py)
        new_summary = call_llama_summarize_api(note.content)

        if new_summary is None:
             return Response(
                {"error": "Failed to generate summary from Llama service. Check API key/URL and connectivity."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        # 2. Update the note's summary field in the database
        note.summary = new_summary
        note.save(update_fields=['summary'])

        # 3. Return the updated note data to the frontend
        serializer = self.get_serializer(note)
        return Response(serializer.data)