import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './Chat.css';

const ChatList = () => {
  const { user } = useAuth();
  const [chatRooms, setChatRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateChat, setShowCreateChat] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchChatRooms();
    if (user?.user_type === 'patient') {
      fetchDoctors();
    }
  }, [user]);

  const fetchChatRooms = async () => {
    try {
      const response = await axios.get('/api/chat/rooms/');
      setChatRooms(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching chat rooms:', error);
      setError('Failed to load chat rooms');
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

  const createAIChat = async () => {
    try {
      const response = await axios.post('/api/chat/rooms/create/', {
        room_type: 'patient_ai'
      });
      
      // If successful, refresh chat rooms
      fetchChatRooms();
      alert('AI chat created successfully!');
    } catch (error) {
      console.error('Error creating AI chat:', error);
      if (error.response?.status === 400) {
        alert('AI chat already exists or failed to create');
      } else {
        alert('Failed to create AI chat. Please try again.');
      }
    }
  };

  const createDoctorChat = async (doctorId) => {
    try {
      const response = await axios.post('/api/chat/rooms/create/', {
        room_type: 'patient_doctor',
        doctor: doctorId
      });
      
      fetchChatRooms();
      setShowCreateChat(false);
      alert('Chat with doctor created successfully!');
    } catch (error) {
      console.error('Error creating doctor chat:', error);
      if (error.response?.status === 400) {
        alert('Chat with this doctor already exists or failed to create');
      } else {
        alert('Failed to create chat. Please try again.');
      }
    }
  };

  const formatLastMessage = (message) => {
    if (!message) return 'No messages yet';
    const content = message.content || '';
    return content.length > 50 ? content.substring(0, 50) + '...' : content;
  };

  const getChatTitle = (room) => {
    if (room.room_type === 'patient_ai') {
      return 'AI Health Assistant';
    }
    
    if (user?.user_type === 'patient') {
      return room.doctor_name ? `Dr. ${room.doctor_name}` : 'Doctor';
    } else if (user?.user_type === 'doctor') {
      return room.patient_name ? room.patient_name : 'Patient';
    }
    
    return 'Chat';
  };

  if (loading) {
    return <div className="loading">Loading chats...</div>;
  }

  return (
    <div className="chat-list-container">
      <div className="chat-header">
        <h1>Messages</h1>
        {user?.user_type === 'patient' && (
          <div className="chat-actions">
            <button onClick={createAIChat} className="btn btn-primary">
              🤖 Chat with AI
            </button>
            <button 
              onClick={() => setShowCreateChat(true)} 
              className="btn btn-secondary"
            >
              👨‍⚕️ Chat with Doctor
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
          <button onClick={fetchChatRooms} className="retry-btn">
            Retry
          </button>
        </div>
      )}

      {showCreateChat && (
        <div className="create-chat-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Select a Doctor</h3>
              <button 
                onClick={() => setShowCreateChat(false)}
                className="close-btn"
              >
                ×
              </button>
            </div>
            <div className="doctor-list">
              {doctors.length > 0 ? (
                doctors.map(doctor => (
                  <div 
                    key={doctor.id} 
                    className="doctor-item"
                    onClick={() => createDoctorChat(doctor.id)}
                  >
                    <div className="doctor-avatar">
                      {(doctor.user || 'D').charAt(0).toUpperCase()}
                    </div>
                    <div className="doctor-info">
                      <h4>Dr. {doctor.user || 'Unknown'}</h4>
                      <p>{doctor.specialization || 'General Practice'}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-doctors">
                  <p>No doctors available for chat</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="chat-rooms">
        {chatRooms.length > 0 ? (
          chatRooms.map(room => (
            <Link key={room.id} to={`/chat/${room.id}`} className="chat-room-item">
              <div className="chat-avatar">
                {room.room_type === 'patient_ai' ? '🤖' : '👨‍⚕️'}
              </div>
              <div className="chat-info">
                <h3>{getChatTitle(room)}</h3>
                <p className="last-message">
                  {formatLastMessage(room.last_message)}
                </p>
              </div>
              {room.unread_count > 0 && (
                <div className="unread-badge">{room.unread_count}</div>
              )}
            </Link>
          ))
        ) : (
          <div className="no-chats">
            <h3>No conversations yet</h3>
            <p>
              {user?.user_type === 'patient' 
                ? 'Start a conversation with a doctor or AI assistant'
                : 'No patient conversations available'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatList;
