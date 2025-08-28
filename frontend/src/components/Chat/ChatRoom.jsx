import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import './Chat.css';

const ChatRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatRoom, setChatRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchChatRoom();
    fetchMessages();
  }, [roomId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchChatRoom = async () => {
    try {
      const response = await axios.get(`/api/chat/rooms/${roomId}/`);
      setChatRoom(response.data);
    } catch (error) {
      console.error('Error fetching chat room:', error);
      navigate('/chat');
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axios.get(`/api/chat/rooms/${roomId}/messages/`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const response = await axios.post(`/api/chat/rooms/${roomId}/send/`, {
        content: newMessage
      });
      
      setMessages(prev => [...prev, response.data]);
      setNewMessage('');
      
      // For AI chat, fetch updated messages to get AI response
      if (chatRoom?.room_type === 'patient_ai') {
        setTimeout(() => {
          fetchMessages();
        }, 1000);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (loading) {
    return <div className="loading">Loading chat...</div>;
  }

  if (!chatRoom) {
    return <div className="error">Chat room not found</div>;
  }

  return (
    <div className="chat-room-container">
      <div className="chat-room-header">
        <button onClick={() => navigate('/chat')} className="back-btn">
          ← Back
        </button>
        <div className="chat-title">
          <h2>
            {chatRoom.room_type === 'patient_ai' 
              ? '🤖 AI Health Assistant' 
              : `👨‍⚕️ Dr. ${chatRoom.doctor_name}`
            }
          </h2>
          <span className="online-status">Online</span>
        </div>
      </div>

      <div className="messages-container">
        <div className="messages-list">
          {messages.map((message) => (
            <div 
              key={message.id} 
              className={`message ${
                message.sender_type === user?.user_type ? 'sent' : 'received'
              }`}
            >
              <div className="message-content">
                <p>{message.content}</p>
                <span className="message-time">
                  {formatTime(message.timestamp)}
                </span>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <form onSubmit={sendMessage} className="message-input-form">
        <div className="message-input-container">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={
              chatRoom.room_type === 'patient_ai' 
                ? 'Ask about your health...' 
                : 'Type your message...'
            }
            className="message-input"
            disabled={sending}
          />
          <button 
            type="submit" 
            className="send-btn"
            disabled={!newMessage.trim() || sending}
          >
            {sending ? '...' : '→'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatRoom;
