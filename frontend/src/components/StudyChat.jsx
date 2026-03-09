// src/components/StudyChat.jsx
import React, { useState, useRef, useEffect } from 'react';
import { getChatResponse, copyToClipboard, formatMessage } from '../services/chatService';
import { useTheme } from '../hooks/useTheme';
import './StudyChat.css';

const StudyChat = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "👋 Hi! I'm your AI Study Assistant. Ask me anything!",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [loadingStartTime, setLoadingStartTime] = useState(null);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { colors } = useTheme();

  const suggestedQuestions = [
    "What is Python?",
    "Explain loops",
    "Hello World in JS",
    "What are variables?"
  ];

  useEffect(() => {
    scrollToBottom();
    inputRef.current?.focus();
  }, [messages]);

  useEffect(() => {
    let timer;
    if (loading && loadingStartTime) {
      timer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - loadingStartTime) / 1000);
        if (elapsed > 5) {
          // Show a thinking message if taking too long
          const thinkingMsg = document.querySelector('.thinking-long');
          if (thinkingMsg) {
            thinkingMsg.textContent = 'Still thinking... this might take a moment';
          }
        }
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [loading, loadingStartTime]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (text = input) => {
    if (!text.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      text: text,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    setLoadingStartTime(Date.now());

    const updatedHistory = [
      ...conversationHistory,
      { role: 'user', content: text }
    ];
    setConversationHistory(updatedHistory);

    try {
      const response = await getChatResponse(text, updatedHistory.slice(-5));
      
      const botMessage = {
        id: Date.now() + 1,
        text: response.text,
        sender: 'bot',
        timestamp: new Date(),
        model: response.model,
        fallback: response.fallback
      };

      setMessages(prev => [...prev, botMessage]);
      setConversationHistory(prev => [
        ...prev,
        { role: 'assistant', content: response.text }
      ]);

    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        text: `❌ ${error.message || 'Please try again'}`,
        sender: 'bot',
        timestamp: new Date(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
      setLoadingStartTime(null);
    }
  };

  const handleCopy = async (text, id) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([{
      id: 1,
      text: "👋 Hi! I'm your AI Study Assistant. Ask me anything!",
      sender: 'bot',
      timestamp: new Date()
    }]);
    setConversationHistory([]);
  };

  return (
    <div className="chat-wrapper">
      <div className="chat-container glass-effect" style={{ background: colors.card }}>
        {/* Chat Header */}
        <div className="chat-header">
          <div className="chat-header-info">
            <div className="chat-avatar-wrapper">
              <div className="chat-avatar">🤖</div>
              <span className="online-indicator"></span>
            </div>
            <div className="chat-title">
              <h2>AI Study Assistant</h2>
              <span className="chat-status">Online • Instant Responses</span>
            </div>
          </div>
          <button onClick={clearChat} className="clear-chat-btn" title="Clear chat">
            🗑️
          </button>
        </div>

        {/* Chat Messages */}
        <div className="chat-messages">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`message-wrapper ${msg.sender === 'user' ? 'user' : 'bot'}`}
            >
              <div className="message-avatar">
                {msg.sender === 'user' ? '👤' : '🤖'}
              </div>
              <div className="message-content-wrapper">
                <div className="message-header">
                  <span className="message-sender">
                    {msg.sender === 'user' ? 'You' : 'AI Assistant'}
                  </span>
                  <span className="message-time">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className={`message-bubble ${msg.sender === 'user' ? 'user' : 'bot'} ${msg.isError ? 'error' : ''}`}>
                  {msg.sender === 'bot' ? (
                    <div 
                      className="message-text"
                      dangerouslySetInnerHTML={{ 
                        __html: formatMessage(msg.text) 
                      }}
                    />
                  ) : (
                    <div className="message-text">{msg.text}</div>
                  )}
                  
                  {msg.model && !msg.fallback && (
                    <div className="message-model">⚡ {msg.model}</div>
                  )}
                  
                  {msg.fallback && (
                    <div className="message-fallback">
                      ⚠️ Quick response mode
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => handleCopy(msg.text, msg.id)}
                  className={`copy-btn ${copiedId === msg.id ? 'copied' : ''}`}
                  title="Copy to clipboard"
                >
                  {copiedId === msg.id ? '✅ Copied!' : '📋 Copy'}
                </button>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="message-wrapper bot">
              <div className="message-avatar">🤖</div>
              <div className="message-content-wrapper">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <div className="thinking-long"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Questions */}
        {messages.length === 1 && !loading && (
          <div className="suggested-questions">
            <p className="suggested-title">Try asking:</p>
            <div className="questions-grid">
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  className="question-chip"
                  onClick={() => handleSend(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Chat Input */}
        <div className="chat-input-area">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask anything... (Press Enter)"
            rows="1"
            disabled={loading}
            className="chat-textarea"
          />
          <button 
            onClick={() => handleSend()} 
            disabled={!input.trim() || loading}
            className="send-button"
            style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})` }}
          >
            {loading ? '⚡' : '📤'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudyChat;