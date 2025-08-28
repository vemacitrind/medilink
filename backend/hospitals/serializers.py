from rest_framework import serializers
from .models import Hospital

class HospitalSerializer(serializers.ModelSerializer):
    distance = serializers.SerializerMethodField()
    
    class Meta:
        model = Hospital
        fields = '__all__'
    
    def get_distance(self, obj):
        # This would calculate distance based on user's location
        # For now, returning None
        return None

class HospitalCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hospital
        fields = '__all__'
