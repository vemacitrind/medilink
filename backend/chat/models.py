from django.db import models
from django.conf import settings

class ChatRoom(models.Model):
    ROOM_TYPE_CHOICES = (
        ('patient_doctor', 'Patient-Doctor'),
        ('patient_ai', 'Patient-AI'),
    )
    
    room_type = models.CharField(max_length=20, choices=ROOM_TYPE_CHOICES)
    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='patient_chats'
    )
    doctor = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='doctor_chats',
        null=True, 
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        unique_together = ['patient', 'doctor', 'room_type']
    
    def __str__(self):
        if self.room_type == 'patient_ai':
            return f"AI Chat - {self.patient.username}"
        return f"{self.patient.username} - Dr. {self.doctor.username}"

class Message(models.Model):
    SENDER_TYPE_CHOICES = (
        ('patient', 'Patient'),
        ('doctor', 'Doctor'),
        ('ai', 'AI'),
    )
    
    chat_room = models.ForeignKey(ChatRoom, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE,
        null=True, 
        blank=True
    )
    sender_type = models.CharField(max_length=10, choices=SENDER_TYPE_CHOICES)
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['timestamp']
    
    def __str__(self):
        return f"{self.sender_type}: {self.content[:50]}..."
