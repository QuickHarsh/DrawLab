import React, { useState, useEffect, useRef } from 'react';
import { Button, Form, Card } from 'react-bootstrap';
import { io, Socket } from 'socket.io-client';
import { useParams } from 'react-router-dom';

interface Message {
    user: string;
    text: string;
    timestamp: number;
}

const ChatBox: React.FC = () => {
    const { sessionId } = useParams<{ sessionId: string }>();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const socketRef = useRef<Socket | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [username] = useState<string>(() => 'User-' + Math.floor(Math.random() * 1000));

    useEffect(() => {
        socketRef.current = io('http://localhost:5001');

        if (sessionId) {
            socketRef.current.emit('join-session', sessionId);
        }

        socketRef.current.on('receive-message', (message: Message) => {
            setMessages((prev) => [...prev, message]);
        });

        return () => {
            socketRef.current?.disconnect();
        };
    }, [sessionId]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    const sendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !socketRef.current || !sessionId) return;

        const message: Message = {
            user: username,
            text: input,
            timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, message]);
        socketRef.current.emit('send-message', { sessionId, message });
        setInput('');
    };

    if (!isOpen) {
        return (
            <Button
                variant="primary"
                className="position-fixed bottom-0 end-0 m-4 rounded-circle shadow-lg d-flex align-items-center justify-content-center"
                style={{ width: '64px', height: '64px', zIndex: 1000, transition: 'transform 0.2s' }}
                onClick={() => setIsOpen(true)}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
                <i className="bi bi-chat-dots-fill fs-3"></i>
            </Button>
        );
    }

    return (
        <Card
            className="position-fixed bottom-0 end-0 m-4 shadow-lg border-0 glass fade-in"
            style={{ width: '380px', height: '550px', zIndex: 1000, display: 'flex', flexDirection: 'column', borderRadius: '16px', overflow: 'hidden' }}
        >
            <Card.Header className="d-flex justify-content-between align-items-center bg-white bg-opacity-50 border-bottom border-light p-3">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-chat-dots-fill text-primary fs-5"></i>
                    <div className="bg-success rounded-circle" style={{ width: '10px', height: '10px' }}></div>
                    <span className="fw-bold text-dark">Team Chat</span>
                </div>
                <Button variant="link" className="text-secondary p-0" onClick={() => setIsOpen(false)}>
                    <i className="bi bi-x-lg"></i>
                </Button>
            </Card.Header>
            <Card.Body className="flex-grow-1 overflow-auto p-3 bg-white bg-opacity-25" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {messages.length === 0 && (
                    <div className="text-center text-muted mt-5">
                        <i className="bi bi-chat-square-text fs-1 opacity-25"></i>
                        <p className="small mt-2">No messages yet. Say hello!</p>
                    </div>
                )}
                {messages.map((msg, idx) => {
                    const isMe = msg.user === username;
                    return (
                        <div
                            key={idx}
                            className={`d-flex flex-column ${isMe ? 'align-items-end' : 'align-items-start'} slide-up`}
                            style={{ animationDelay: `${idx * 0.05}s` }}
                        >
                            {!isMe && <small className="text-muted ms-1 mb-1" style={{ fontSize: '0.7rem' }}>{msg.user}</small>}
                            <div
                                className={`p-3 shadow-sm ${isMe ? 'bg-primary text-white' : 'bg-white text-dark'}`}
                                style={{
                                    maxWidth: '85%',
                                    wordWrap: 'break-word',
                                    borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                    fontSize: '0.95rem'
                                }}
                            >
                                {msg.text}
                            </div>
                            {isMe && <small className="text-muted me-1 mt-1" style={{ fontSize: '0.65rem' }}>Just now</small>}
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </Card.Body>
            <Card.Footer className="bg-white bg-opacity-50 border-top border-light p-3">
                <Form onSubmit={sendMessage} className="d-flex gap-2">
                    <Form.Control
                        type="text"
                        placeholder="Type a message..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="rounded-pill border-0 bg-light px-3"
                        style={{ boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.05)' }}
                    />
                    <Button type="submit" variant="primary" className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '38px', height: '38px' }} disabled={!input.trim()}>
                        <i className="bi bi-send-fill small"></i>
                    </Button>
                </Form>
            </Card.Footer>
        </Card>
    );
};

export default ChatBox;
