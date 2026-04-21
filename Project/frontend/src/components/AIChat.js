import React, { useState, useEffect, useRef } from 'react';
import './AIChat.css';
import API_BASE_URL from '../config';
import botIcon from '../assets/bot-icon.png';

const AIChat = ({ isOpen, setIsOpen, lastPrediction }) => {
    const [messages, setMessages] = useState([
        { role: 'assistant', text: 'Welcome! I am your AI Safety Assistant. I can help you understand fraud patterns, analyze fake accounts, and protect your digital footprint. How can I assist you today?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef(null);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessage,
                    history: messages.map(m => ({ role: m.role, parts: [m.text] })),
                    context: lastPrediction // Pass the last search result to AI for context
                })
            });

            const data = await response.json();
            setMessages(prev => [...prev, { role: 'assistant', text: data.response }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, I lost connection to the safety network.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`ai-chat-container ${isOpen ? 'open' : ''}`}>
            {!isOpen && (
                <button className="chat-toggle-btn" onClick={() => setIsOpen(true)}>
                    <div className="bot-icon-wrapper">
                        <img src={botIcon} alt="AI Safety Assistant" width="40" height="40" style={{ borderRadius: '50%' }} />
                    </div>
                    <span className="toggle-text">Security Assistant</span>
                </button>
            )}

            {isOpen && (
                <div className="chat-window glass-card">
                    <div className="chat-header">
                        <div className="chat-header-info">
                            <div className="chat-header-avatar">🛡️</div>
                            <div className="chat-header-text">
                                <h3>Safety Intelligence</h3>
                                <div className="chat-header-sub">
                                    <span className="chat-online-dot" />
                                    AI Safety Assistant · Online
                                </div>
                            </div>
                        </div>
                        <button className="close-btn" onClick={() => setIsOpen(false)}>×</button>
                    </div>
                    <div className="chat-messages">
                        {messages.map((msg, i) => (
                            <div key={i} className={`message ${msg.role}`}>
                                <div className="message-content">{msg.text}</div>
                            </div>
                        ))}
                        {loading && <div className="message assistant loading">...</div>}
                        <div ref={chatEndRef} />
                    </div>
                    <div className="chat-input-area">
                        <input
                            type="text"
                            placeholder="Ask about fraud..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <button onClick={handleSend} disabled={loading}>→</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIChat;
