from django.urls import path
from . import views

urlpatterns = [
    path('rooms/', views.ChatRoomListView.as_view(), name='chat_room_list'),
    path('rooms/create/', views.ChatRoomCreateView.as_view(), name='chat_room_create'),
    path('rooms/<int:pk>/', views.ChatRoomDetailView.as_view(), name='chat_room_detail'),
    path('rooms/<int:chat_room_id>/messages/', views.MessageListView.as_view(), name='message_list'),
    path('rooms/<int:chat_room_id>/send/', views.send_message, name='send_message'),
    path('rooms/<int:chat_room_id>/mark-read/', views.mark_messages_read, name='mark_messages_read'),
]
