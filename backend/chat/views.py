from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q
from django.conf import settings
import openai
from .models import ChatRoom, Message
from .serializers import (
    ChatRoomSerializer, 
    ChatRoomCreateSerializer, 
    MessageSerializer
)

# Set OpenAI API key
openai.api_key = settings.OPENAI_API_KEY

class ChatRoomListView(generics.ListAPIView):
    serializer_class = ChatRoomSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'patient':
            return ChatRoom.objects.filter(patient=user, is_active=True)
        elif user.user_type == 'doctor':
            return ChatRoom.objects.filter(doctor=user, is_active=True)
        return ChatRoom.objects.none()

class ChatRoomCreateView(generics.CreateAPIView):
    serializer_class = ChatRoomCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        if self.request.user.user_type != 'patient':
            raise permissions.PermissionDenied("Only patients can create chat rooms")
        
        room_type = serializer.validated_data['room_type']
        doctor = serializer.validated_data.get('doctor')
        
        # Check if chat room already exists
        existing_room = None
        if room_type == 'patient_doctor':
            existing_room = ChatRoom.objects.filter(
                patient=self.request.user,
                doctor=doctor,
                room_type=room_type
            ).first()
        elif room_type == 'patient_ai':
            existing_room = ChatRoom.objects.filter(
                patient=self.request.user,
                room_type=room_type
            ).first()
        
        if existing_room:
            existing_room.is_active = True
            existing_room.save()
            return Response(ChatRoomSerializer(existing_room, context={'request': self.request}).data)
        
        serializer.save(patient=self.request.user)

class ChatRoomDetailView(generics.RetrieveAPIView):
    serializer_class = ChatRoomSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'patient':
            return ChatRoom.objects.filter(patient=user)
        elif user.user_type == 'doctor':
            return ChatRoom.objects.filter(doctor=user)
        return ChatRoom.objects.none()

class MessageListView(generics.ListAPIView):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        chat_room_id = self.kwargs['chat_room_id']
        user = self.request.user
        
        # Verify user has access to this chat room
        try:
            if user.user_type == 'patient':
                chat_room = ChatRoom.objects.get(id=chat_room_id, patient=user)
            elif user.user_type == 'doctor':
                chat_room = ChatRoom.objects.get(id=chat_room_id, doctor=user)
            else:
                return Message.objects.none()
        except ChatRoom.DoesNotExist:
            return Message.objects.none()
        
        # Mark messages as read
        if user.user_type == 'patient':
            Message.objects.filter(
                chat_room=chat_room, 
                sender_type='doctor', 
                is_read=False
            ).update(is_read=True)
        elif user.user_type == 'doctor':
            Message.objects.filter(
                chat_room=chat_room, 
                sender_type='patient', 
                is_read=False
            ).update(is_read=True)
        
        return Message.objects.filter(chat_room=chat_room)

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def send_message(request, chat_room_id):
    """Send a message in a chat room"""
    try:
        user = request.user
        
        # Get chat room and verify access
        if user.user_type == 'patient':
            chat_room = ChatRoom.objects.get(id=chat_room_id, patient=user)
            sender_type = 'patient'
        elif user.user_type == 'doctor':
            chat_room = ChatRoom.objects.get(id=chat_room_id, doctor=user)
            sender_type = 'doctor'
        else:
            return Response({'error': 'Invalid user type'}, status=status.HTTP_403_FORBIDDEN)
        
    except ChatRoom.DoesNotExist:
        return Response({'error': 'Chat room not found'}, status=status.HTTP_404_NOT_FOUND)
    
    content = request.data.get('content')
    if not content:
        return Response({'error': 'Message content is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Create message
    message = Message.objects.create(
        chat_room=chat_room,
        sender=user,
        sender_type=sender_type,
        content=content
    )
    
    # If this is an AI chat and patient sent message, generate AI response
    if chat_room.room_type == 'patient_ai' and sender_type == 'patient':
        ai_response = generate_ai_response(content, chat_room)
        if ai_response:
            ai_message = Message.objects.create(
                chat_room=chat_room,
                sender_type='ai',
                content=ai_response
            )
    
    # Update chat room timestamp
    chat_room.save()
    
    return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)

def generate_ai_response(user_message, chat_room):
    """Generate AI response using OpenAI"""
    if not settings.OPENAI_API_KEY:
        return "I'm sorry, AI chat is currently unavailable. Please contact a doctor for medical assistance."
    
    try:
        # Get recent conversation history
        recent_messages = Message.objects.filter(
            chat_room=chat_room
        ).order_by('-timestamp')[:10]
        
        # Build conversation context
        conversation = []
        conversation.append({
            "role": "system", 
            "content": "You are a helpful medical AI assistant. Provide general health information and advice, but always recommend consulting with a healthcare professional for serious concerns. Do not provide specific diagnoses or prescriptions."
        })
        
        # Add recent messages to context
        for msg in reversed(recent_messages):
            if msg.sender_type == 'patient':
                conversation.append({"role": "user", "content": msg.content})
            elif msg.sender_type == 'ai':
                conversation.append({"role": "assistant", "content": msg.content})
        
        # Generate response
        response = openai.ChatCompletion.create(
            model="gpt-3.5-turbo",
            messages=conversation,
            max_tokens=500,
            temperature=0.7
        )
        
        return response.choices[0].message.content
        
    except Exception as e:
        print(f"OpenAI API error: {e}")
        return "I'm sorry, I'm having trouble processing your request right now. Please try again later or contact a healthcare professional."

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_messages_read(request, chat_room_id):
    """Mark messages as read"""
    try:
        user = request.user
        
        if user.user_type == 'patient':
            chat_room = ChatRoom.objects.get(id=chat_room_id, patient=user)
            Message.objects.filter(
                chat_room=chat_room, 
                sender_type='doctor', 
                is_read=False
            ).update(is_read=True)
        elif user.user_type == 'doctor':
            chat_room = ChatRoom.objects.get(id=chat_room_id, doctor=user)
            Message.objects.filter(
                chat_room=chat_room, 
                sender_type='patient', 
                is_read=False
            ).update(is_read=True)
        
        return Response({'success': True})
        
    except ChatRoom.DoesNotExist:
        return Response({'error': 'Chat room not found'}, status=status.HTTP_404_NOT_FOUND)
