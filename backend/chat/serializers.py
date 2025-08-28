from rest_framework import serializers
from .models import ChatRoom, Message
from accounts.serializers import UserSerializer

class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.get_full_name', read_only=True)
    
    class Meta:
        model = Message
        fields = '__all__'
        read_only_fields = ('sender', 'timestamp')

class ChatRoomSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.get_full_name', read_only=True)
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatRoom
        fields = '__all__'
        read_only_fields = ('patient', 'created_at', 'updated_at')
    
    def get_last_message(self, obj):
        last_message = obj.messages.last()
        if last_message:
            return MessageSerializer(last_message).data
        return None
    
    def get_unread_count(self, obj):
        user = self.context['request'].user
        if user.user_type == 'patient':
            return obj.messages.filter(sender_type='doctor', is_read=False).count()
        elif user.user_type == 'doctor':
            return obj.messages.filter(sender_type='patient', is_read=False).count()
        return 0

class ChatRoomCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatRoom
        fields = ('room_type', 'doctor')
    
    def validate(self, attrs):
        room_type = attrs.get('room_type')
        doctor = attrs.get('doctor')
        
        if room_type == 'patient_doctor' and not doctor:
            raise serializers.ValidationError("Doctor is required for patient-doctor chat")
        
        if room_type == 'patient_doctor' and doctor.user_type != 'doctor':
            raise serializers.ValidationError("Selected user is not a doctor")
        
        if room_type == 'patient_ai' and doctor:
            raise serializers.ValidationError("Doctor should not be specified for AI chat")
        
        return attrs
