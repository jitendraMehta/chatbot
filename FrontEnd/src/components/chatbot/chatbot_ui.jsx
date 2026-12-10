import React, { useState } from 'react';

function Chatbot_ui() {
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false)
    const threadId = 'session-1';


    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!query.trim()) return; // Prevent empty submissions

        const currentQuery = query;
        setMessages((prev) => [...prev, { sender: 'user', text: currentQuery }]);
        setQuery('');

        try {
            setIsLoading(true)
            const response = await fetch('http://localhost:8000/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    query: currentQuery,
                    thread_id: threadId,
                }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }

            const data = await response.json();
            setMessages((prev) => [...prev, { sender: 'bot', text: data.reply }]);
        } catch (error) {
            console.error('Error connecting to backend:', error);
            setMessages((prev) => [
                ...prev,
                { sender: 'bot', text: 'Error: Could not reach the FastAPI server.' },
            ]);
            setIsLoading(false);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="chatbot-wrapper">
            <h1>ChatBot</h1>

            <div className="chatbot-body">
                {messages.map((msg, index) => (
                    <p key={index} className={msg.sender === 'user' ? 'user-message' : 'bot-message'}>
                        {msg.sender === 'bot' ? (
                            <>
                                {msg.text} <strong>-:{msg.sender}</strong>
                            </>
                        ) : (
                            <>
                                <strong>{msg.sender}:</strong> {msg.text}
                            </>
                        )}
                    </p>
                ))}
                {isLoading && <div className='bot-message'>bot is typing...</div>}
            </div>

            <form onSubmit={handleSubmit}>
                <div className="chatbot-input">
                    <input
                        type="text"
                        placeholder="Ask something..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <button type="submit">Go</button>
                </div>
            </form>
        </div>
    );
}

export default Chatbot_ui;
