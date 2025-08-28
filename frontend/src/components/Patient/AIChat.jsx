import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const AIChat = () => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatStarted, setChatStarted] = useState(false);
  const [chatRoom, setChatRoom] = useState(null);
  const messagesEndRef = useRef(null);

  const quickQuestions = [
    "What are the symptoms of flu?",
    "How to reduce fever naturally?",
    "When should I see a doctor?",
    "What is a healthy diet?",
    "How much water should I drink daily?",
    "What are signs of dehydration?"
  ];

  const healthTips = [
    {
      icon: "💧",
      title: "Stay Hydrated",
      description: "Drink 8-10 glasses of water daily"
    },
    {
      icon: "🏃‍♂️",
      title: "Exercise Regularly",
      description: "30 minutes of activity daily"
    },
    {
      icon: "😴",
      title: "Get Quality Sleep",
      description: "7-9 hours of sleep per night"
    },
    {
      icon: "🥗",
      title: "Eat Balanced Meals",
      description: "Include fruits and vegetables"
    }
  ];

  useEffect(() => {
    initializeChat();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initializeChat = async () => {
    try {
      // Try to get existing AI chat room
      const roomsResponse = await axios.get('/api/chat/rooms/');
      const aiRoom = roomsResponse.data.find(room => room.room_type === 'patient_ai');
      
      if (aiRoom) {
        setChatRoom(aiRoom);
        fetchMessages(aiRoom.id);
        setChatStarted(true);
      } else {
        // Create new AI chat room
        const createResponse = await axios.post('/api/chat/rooms/create/', {
          room_type: 'patient_ai'
        });
        setChatRoom(createResponse.data);
        
        // Add welcome message
        const welcomeMessage = {
          id: Date.now(),
          content: "Hello! I'm your AI Health Assistant. I'm here to help answer your health-related questions and provide general medical information. How can I assist you today?",
          sender_type: 'ai',
          timestamp: new Date().toISOString()
        };
        setMessages([welcomeMessage]);
        setChatStarted(true);
      }
    } catch (error) {
      console.error('Error initializing chat:', error);
      // Fallback to local chat without backend
      const welcomeMessage = {
        id: Date.now(),
        content: "Hello! I'm your AI Health Assistant. I'm here to help answer your health-related questions and provide general medical information. How can I assist you today?",
        sender_type: 'ai',
        timestamp: new Date().toISOString()
      };
      setMessages([welcomeMessage]);
      setChatStarted(true);
    }
  };

  const fetchMessages = async (roomId) => {
    try {
      const response = await axios.get(`/api/chat/rooms/${roomId}/messages/`);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const sendMessage = async (messageText = newMessage) => {
    if (!messageText.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      content: messageText,
      sender_type: 'patient',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setLoading(true);

    try {
      if (chatRoom) {
        // Send to backend
        await axios.post(`/api/chat/rooms/${chatRoom.id}/send/`, {
          content: messageText
        });
        // Fetch updated messages (including AI response)
        setTimeout(() => fetchMessages(chatRoom.id), 1000);
      } else {
        // Fallback to simulated AI response
        const aiResponse = await getSimulatedAIResponse(messageText);
        const aiMessage = {
          id: Date.now() + 1,
          content: aiResponse,
          sender_type: 'ai',
          timestamp: new Date().toISOString()
        };
        setTimeout(() => setMessages(prev => [...prev, aiMessage]), 1000);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: Date.now() + 1,
        content: "I'm sorry, I'm having trouble responding right now. Please try again later or consult with a healthcare professional for medical advice.",
        sender_type: 'ai',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const getSimulatedAIResponse = async (message) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('fever')) {
      return "For fever management:\n\n• Rest and stay hydrated\n• Take acetaminophen or ibuprofen as directed\n• Use cool compresses\n• Seek medical attention if fever exceeds 103°F (39.4°C) or persists\n\n⚠️ This is general information. Please consult a healthcare professional for personalized medical advice.";
    }
    
    if (lowerMessage.includes('flu') || lowerMessage.includes('symptoms')) {
      return "Common flu symptoms include:\n\n• Fever and chills\n• Cough and sore throat\n• Body aches and fatigue\n• Headache\n• Runny or stuffy nose\n\nIf symptoms are severe or you're in a high-risk group, please consult a healthcare provider.\n\n⚠️ This is general information only.";
    }
    
    if (lowerMessage.includes('water') || lowerMessage.includes('hydration')) {
      return "Daily water intake recommendations:\n\n• Men: About 15.5 cups (3.7 liters) of fluids daily\n• Women: About 11.5 cups (2.7 liters) of fluids daily\n\nFactors affecting hydration needs:\n• Physical activity\n• Climate\n• Overall health\n• Pregnancy or breastfeeding\n\nSigns of good hydration: pale yellow urine, moist lips, good energy levels.";
    }
    
    if (lowerMessage.includes('diet') || lowerMessage.includes('healthy eating')) {
      return "A healthy diet includes:\n\n• 🥬 Plenty of vegetables and fruits\n• 🌾 Whole grains\n• 🐟 Lean proteins (fish, poultry, beans)\n• 🥛 Low-fat dairy products\n• 🥜 Healthy fats (nuts, olive oil)\n\nLimit:\n• Processed foods\n• Added sugars\n• Excessive sodium\n• Saturated fats\n\nConsider consulting a nutritionist for personalized dietary advice.";
    }
    
    if (lowerMessage.includes('doctor') || lowerMessage.includes('see a doctor')) {
      return "You should see a doctor if you experience:\n\n🚨 Emergency symptoms:\n• Chest pain or difficulty breathing\n• Severe abdominal pain\n• High fever (103°F+)\n• Signs of stroke\n• Severe allergic reactions\n\n📋 Regular check-ups for:\n• Persistent symptoms\n• Chronic condition management\n• Preventive care\n• Medication reviews\n\nWhen in doubt, it's always better to consult a healthcare professional.";
    }
    
    return "Thank you for your question. While I can provide general health information, I recommend consulting with a qualified healthcare professional for personalized medical advice. They can properly assess your specific situation and provide appropriate guidance.\n\nIs there anything else I can help you with regarding general health information?";
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const clearChat = () => {
    if (window.confirm('Are you sure you want to clear the chat history?')) {
      setMessages([]);
      setChatStarted(false);
      setTimeout(() => initializeChat(), 500);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Chat Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <span className="text-2xl">🤖</span>
            </div>
            <div>
              <h2 className="text-xl font-semibold">AI Health Assistant</h2>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-blue-100 text-sm">Online - Ready to help</span>
              </div>
            </div>
          </div>
          <button 
            onClick={clearChat}
            className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition-colors"
          >
            🗑️ Clear Chat
          </button>
        </div>
      </div>

      {/* Welcome Screen */}
      {!chatStarted && (
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto text-center">
            <div className="text-6xl mb-6">🤖</div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Welcome to AI Health Assistant</h3>
            <p className="text-gray-600 mb-8">I can help answer your health questions and provide general medical information.</p>
            
            <div className="mb-8">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Quick Questions:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {quickQuestions.map((question, index) => (
                  <button
                    key={index}
                    className="p-4 bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 rounded-lg text-left transition-colors"
                    onClick={() => sendMessage(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Health Tips:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {healthTips.map((tip, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4 text-center">
                    <div className="text-3xl mb-3">{tip.icon}</div>
                    <h5 className="font-semibold text-gray-900 mb-2">{tip.title}</h5>
                    <p className="text-sm text-gray-600">{tip.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      {chatStarted && (
        <div className="flex-1 p-6 overflow-y-auto bg-gray-50">
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.sender_type === 'patient' ? 'justify-end' : 'justify-start'}`}>
                <div className="flex items-start space-x-3 max-w-3xl">
                  {message.sender_type === 'ai' && (
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm">🤖</span>
                    </div>
                  )}
                  
                  <div className={`rounded-2xl px-4 py-3 ${
                    message.sender_type === 'patient'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-900'
                  }`}>
                    <div className="whitespace-pre-wrap">
                      {message.content.split('\n').map((line, index) => (
                        <React.Fragment key={index}>
                          {line}
                          {index < message.content.split('\n').length - 1 && <br />}
                        </React.Fragment>
                      ))}
                    </div>
                    <div className={`text-xs mt-2 ${
                      message.sender_type === 'patient' ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                  
                  {message.sender_type === 'patient' && (
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-gray-600 text-sm">👤</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">🤖</span>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      {/* Chat Input */}
      <div className="p-6 bg-white border-t border-gray-200">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
          <p className="text-yellow-800 text-sm text-center">
            ⚠️ This AI provides general health information only. Always consult healthcare professionals for medical advice.
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="flex space-x-4">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Ask me about your health concerns..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
          <button 
            type="submit" 
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!newMessage.trim() || loading}
          >
            {loading ? '⏳' : '📤'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIChat;
