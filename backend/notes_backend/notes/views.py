# notes/views.py

from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view # NEW IMPORT: api_view
from rest_framework.response import Response
from .models import Note
from .serializers import NoteSerializer
# UPDATED IMPORT: pull all functions from the dedicated service file
from .ai_service import call_llama_summarize_api, call_llama_style_api, call_llama_predict_api 


# --- NOTE VIEWSET (DRF CRUD + AI Actions) ---
class NoteViewSet(viewsets.ModelViewSet):
    """
    A ViewSet for Note instances, providing standard CRUD and custom AI actions.
    """
    queryset = Note.objects.all().order_by('-updated_at')
    serializer_class = NoteSerializer

    # Custom action 1: /api/notes/{pk}/summarize/
    @action(detail=True, methods=['post'])
    def summarize(self, request, pk=None):
        try:
            note = self.get_object()
        except Note.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        new_summary = call_llama_summarize_api(note.content)

        if new_summary is None:
             return Response(
                {"error": "Failed to generate summary from Llama service. Is Ollama running?"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        note.summary = new_summary
        note.save(update_fields=['summary'])

        serializer = self.get_serializer(note)
        return Response(serializer.data)

    # Custom action 2: /api/notes/{pk}/style/ (NEW)
    @action(detail=True, methods=['post'])
    def style(self, request, pk=None):
        """
        Requests Llama to generate a Tailwind CSS style string for a note.
        """
        try:
            note = self.get_object()
        except Note.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        style_classes = call_llama_style_api(note.content)

        if style_classes is None:
             return Response(
                {"error": "Failed to generate styles from Llama service."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        # Return the generated classes to the frontend
        return Response({'style_classes': style_classes}, status=status.HTTP_200_OK)


# --- NEW GLOBAL PREDICT ENDPOINT (Function-Based View) ---
@api_view(['POST']) # Use @api_view decorator for function-based view
def predict_text(request):
    """
    Endpoint for real-time predictive text generation.
    Accessible at /api/predict/
    """
    # request.data handles incoming JSON from the frontend
    try:
        prompt_text = request.data.get('prompt', '')
        if not prompt_text:
            return Response({"error": "No prompt text provided."}, status=status.HTTP_400_BAD_REQUEST)
        
        prediction = call_llama_predict_api(prompt_text)

        if prediction is None:
            return Response(
                {"error": "Prediction service failed."}, 
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        return Response({'prediction_text': prediction})

    except Exception as e:
        print(f"Prediction view error: {e}")
        return Response({"error": "An internal error occurred."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)