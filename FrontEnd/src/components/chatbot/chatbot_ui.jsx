import React, { useState } from 'react';

function Chatbot_ui() {
    const [query, setQuery] = useState('');
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const threadId = 'session-1';

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        const currentQuery = query;
        // 1. Add user message AND an empty placeholder message for the bot
        setMessages((prev) => [
            ...prev,
            { sender: 'user', text: currentQuery },
            { sender: 'bot', text: '' },
        ]);
        setQuery('');

        try {
            setIsLoading(true);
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

            // 2. Read the plain-text stream instead of calling response.json()
            const reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunkText = decoder.decode(value, { stream: true });

                // 3. Append each incoming token to the last (bot) message live
                setMessages((prev) => {
                    const updated = [...prev];
                    const lastIndex = updated.length - 1;
                    updated[lastIndex] = {
                        ...updated[lastIndex],
                        text: updated[lastIndex].text + chunkText,
                    };
                    return updated;
                });
            }
        } catch (error) {
            console.error('Error:', error);
            setMessages((prev) => {
                const updated = [...prev];
                updated[updated.length - 1] = {
                    sender: 'bot',
                    text: `Error: ${error.message}`,
                };
                return updated;
            });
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
                {isLoading && <div className="bot-message">bot is typing...</div>}
            </div>

            <form onSubmit={handleSubmit}>
                <div className="chatbot-input">
                    <input
                        type="text"
                        placeholder="Ask something..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <button type="submit" disabled={isLoading}>Go</button>
                </div>
            </form>
        </div>
    );
}

export default Chatbot_ui;