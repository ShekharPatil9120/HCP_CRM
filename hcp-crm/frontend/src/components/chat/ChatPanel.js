import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendAgentMessage, clearChat, addUserMessage } from '../../store/slices/agentSlice';

const ChatPanel = () => {
  const dispatch = useDispatch();
  const { messages, loading } = useSelector(state => state.agent);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = () => {
    if (input.trim()) {
      dispatch(addUserMessage({ role: 'user', content: input, timestamp: new Date().toISOString() }));
      dispatch(sendAgentMessage({ message: input, sessionId: 'session1', history: messages }));
      setInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  const suggestedPrompts = [
    "Met Dr. Sharma today, discussed OncoPrime efficacy...",
    "Get history for Dr. Patel",
    "Analyze sentiment: The doctor seemed hesitant...",
    "Suggest follow-ups for interaction 1"
  ];

  return (
    <div className="chat-panel">
      <div className="chat-header">
        🤖 AI Assistant
        <button onClick={() => dispatch(clearChat())} className="clear-btn">Clear Chat</button>
      </div>
      <div className="chat-subtitle">Log interaction via chat</div>
      <div className="messages">
        {messages.length === 0 && (
          <div className="empty-state">
            {suggestedPrompts.map((prompt, index) => (
              <button key={index} onClick={() => setInput(prompt)} className="suggested-prompt">
                {prompt}
              </button>
            ))}
          </div>
        )}
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role === 'user' ? 'user' : 'assistant'}`}>
            <div className="message-content">{msg.content}</div>
            {msg.role === 'assistant' && msg.action_taken && (
              <div className="message-footer">
                ✅ Tool used: {msg.action_taken} · ID #{msg.interaction_id}
              </div>
            )}
          </div>
        ))}
        {loading && <div className="typing">...</div>}
        <div ref={messagesEndRef} />
      </div>
      <div className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message..."
        />
        <button onClick={handleSend} disabled={loading}>Send</button>
      </div>
    </div>
  );
};

export default ChatPanel;