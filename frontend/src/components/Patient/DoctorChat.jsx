import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const DoctorChat = () => {
  const [chatRooms, setChatRooms] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [error, setError] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchChatRooms();
    fetchDoctors();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchChatRooms = async () => {
    try {
      const response = await axios.get('/api/chat/rooms/');
      const doctorChats = response.data.filter(room => room.room_type === 'patient_doctor');
      setChatRooms(doctorChats);
      setError('');
    } catch (error) {
      console.error('Error fetching chat rooms:', error);
      setError('Failed to load chat rooms');
      setChatRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await axios.get('/api/auth/doctors/');
      setDoctors(response.data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchMessages = async (roomId) => {
    try {
      const response = await axios.get(`/api/chat/rooms/${roomId}/messages/`);
      setMessages(response.data);
      
      // Mark messages as read
      await axios.post(`/api/chat/rooms/${roomId}/mark-read/`);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setMessages([]);
    }
  };

  const selectChat = (chatRoom) => {
    setSelectedChat(chatRoom);
    fetchMessages(chatRoom.id);
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || sendingMessage) return;

    setSendingMessage(true);
    try {
      const response = await axios.post(`/api/chat/rooms/${selectedChat.id}/send/`, {
        content: newMessage
      });
      
      setMessages(prev => [...prev, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSendingMessage(false);
    }
  };

  const createNewChat = async (doctorId) => {
    try {
      const response = await axios.post('/api/chat/rooms/create/', {
        room_type: 'patient_doctor',
        doctor: doctorId
      });
      
      fetchChatRooms();
      setShowNewChatModal(false);
      
      // Select the new chat room
      const newRoom = response.data;
      setSelectedChat(newRoom);
      setMessages([]);
      
      alert('Chat created successfully!');
    } catch (error) {
      console.error('Error creating chat:', error);
      const errorMessage = error.response?.data?.non_field_errors?.[0] ||
                          error.response?.data?.detail ||
                          'Failed to create chat or chat already exists';
      alert(errorMessage);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatLastMessage = (message) => {
    if (!message || !message.content) return 'No messages yet';
    const content = message.content;
    return content.length > 30 ? content.substring(0, 30) + '...' : content;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Chat Sidebar */}
      <div className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col">
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Doctor Chats</h3>
            <button 
              onClick={() => setShowNewChatModal(true)}
              className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-700 transition-colors"
            >
              ➕ New Chat
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="m-4 bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-center">
              <span className="text-red-400 mr-2">⚠️</span>
              <div>
                <p className="text-red-800 text-sm">{error}</p>
                <button 
                  onClick={fetchChatRooms}
                  className="text-red-600 hover:text-red-800 underline text-sm mt-1"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto p-4">
          {chatRooms.length > 0 ? (
            <div className="space-y-2">
              {chatRooms.map((room) => (
                <div
                  key={room.id}
                  onClick={() => selectChat(room)}
                  className={`p-4 rounded-lg cursor-pointer transition-colors ${
                    selectedChat?.id === room.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      selectedChat?.id === room.id ? 'bg-white bg-opacity-20' : 'bg-blue-100'
                    }`}>
                      <span className={selectedChat?.id === room.id ? 'text-white' : 'text-blue-600'}>
                        👨‍⚕️
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">
                        Dr. {room.doctor_name || 'Unknown'}
                      </h4>
                      <p className={`text-sm truncate ${
                        selectedChat?.id === room.id ? 'text-blue-100' : 'text-gray-600'
                      }`}>
                        {formatLastMessage(room.last_message)}
                      </p>
                    </div>
                    {room.unread_count > 0 && (
                      <div className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {room.unread_count}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="font-medium text-gray-900 mb-2">No doctor chats yet</h3>
              <p className="text-gray-600 text-sm mb-4">Start a conversation with a doctor</p>
              <button 
                onClick={() => setShowNewChatModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Start a Chat
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Chat Main Area */}
      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-700 p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <span>👨‍⚕️</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Dr. {selectedChat.doctor_name}</h3>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      <span className="text-blue-100 text-sm">Online</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1 rounded-lg text-sm transition-colors">
                    📞 Call
                  </button>
                  <button className="bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1 rounded-lg text-sm transition-colors">
                    📹 Video
                  </button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div key={message.id} className={`flex ${message.sender_type === 'patient' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                      message.sender_type === 'patient'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white border border-gray-200 text-gray-900'
                    }`}>
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      <span className={`text-xs mt-1 block ${
                        message.sender_type === 'patient' ? 'text-blue-100' : 'text-gray-500'
                      }`}>
                        {formatTime(message.timestamp)}
                      </span>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Message Input */}
            <form onSubmit={sendMessage} className="p-6 bg-white border-t border-gray-200">
              <div className="flex space-x-4">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={sendingMessage}
                />
                <button 
                  type="submit" 
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!newMessage.trim() || sendingMessage}
                >
                  {sendingMessage ? '⏳' : '📤'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a chat to start messaging</h3>
              <p className="text-gray-600">Choose a doctor from the sidebar to begin your conversation</p>
            </div>
          </div>
        )}
      </div>

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Start New Chat</h3>
                <button 
                  onClick={() => setShowNewChatModal(false)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6 max-h-96 overflow-y-auto">
              {doctors.length > 0 ? (
                <div className="space-y-3">
                  {doctors.map((doctor) => (
                    <div 
                      key={doctor.id} 
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white">👨‍⚕️</span>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">Dr. {doctor.user}</h4>
                          <p className="text-gray-600 text-sm">{doctor.specialization}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => createNewChat(doctor.user)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Start Chat
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">👨‍⚕️</div>
                  <p className="text-gray-600">No doctors available for chat</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorChat;
