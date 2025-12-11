# notes/serializers.py

from rest_framework import serializers
from .models import Note

class NoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        # Fields to expose in the API. 
        # 'summary' and 'id' are crucial.
        fields = '__all__' 
        # Alternatively, list them explicitly:
        # fields = ('id', 'title', 'content', 'summary', 'created_at', 'updated_at')