import React, { useState } from 'react';
import LogInteractionForm from '../components/form/LogInteractionForm';
import ChatPanel from '../components/chat/ChatPanel';

const LogInteractionScreen = () => {
  const [tab, setTab] = useState('form');

  return (
    <div className="log-screen">
      <div className="tabs">
        <button className={tab === 'form' ? 'active' : ''} onClick={() => setTab('form')}>Structured Form</button>
        <button className={tab === 'chat' ? 'active' : ''} onClick={() => setTab('chat')}>AI Chat</button>
        <button className={tab === 'both' ? 'active' : ''} onClick={() => setTab('both')}>Both</button>
      </div>
      {tab === 'form' && <LogInteractionForm />}
      {tab === 'chat' && <ChatPanel />}
      {tab === 'both' && (
        <div className="both-layout">
          <div className="form-side">
            <LogInteractionForm />
          </div>
          <div className="chat-side">
            <ChatPanel />
          </div>
        </div>
      )}
    </div>
  );
};

export default LogInteractionScreen;