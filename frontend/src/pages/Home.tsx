import React, { useState } from 'react';
import { Container, Row, Col, Button, Card, Modal, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home: React.FC = () => {
    const navigate = useNavigate();
    const { username } = useAuth();
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [sessionIdInput, setSessionIdInput] = useState('');

    const createSession = () => {
        const sessionId = Math.random().toString(36).substring(7);
        navigate(`/board/${sessionId}`);
    };

    const handleJoinSession = (e: React.FormEvent) => {
        e.preventDefault();
        if (sessionIdInput.trim()) {
            navigate(`/board/${sessionIdInput.trim()}`);
        }
    };

    return (
        <Container className="mt-5">
            <Row className="justify-content-center text-center mb-5 slide-up">
                <Col md={8}>
                    <h1 className="display-4 fw-bold mb-3">
                        Welcome back, <span className="text-primary">{username}</span>!
                    </h1>
                    <p className="lead text-secondary mb-4">
                        Collaborate in real-time with AI-powered tools. Create a new board or join your team.
                    </p>
                </Col>
            </Row>

            <Row className="g-4 justify-content-center slide-up" style={{ animationDelay: '0.2s' }}>
                <Col md={5} lg={4}>
                    <Card className="h-100 border-0 shadow-sm hover-card glass" style={{ transition: 'transform 0.3s ease' }}>
                        <Card.Body className="d-flex flex-column justify-content-center align-items-center p-5 text-center">
                            <div className="bg-primary bg-opacity-10 p-4 rounded-circle mb-4 text-primary">
                                <i className="bi bi-plus-lg fs-1"></i>
                            </div>
                            <Card.Title className="h3 mb-3">New Session</Card.Title>
                            <Card.Text className="text-muted mb-4">
                                Start a fresh whiteboard and invite others to collaborate.
                            </Card.Text>
                            <Button variant="primary" size="lg" className="w-100 rounded-pill" onClick={createSession}>
                                Create Whiteboard
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={5} lg={4}>
                    <Card className="h-100 border-0 shadow-sm hover-card glass" style={{ transition: 'transform 0.3s ease' }}>
                        <Card.Body className="d-flex flex-column justify-content-center align-items-center p-5 text-center">
                            <div className="bg-secondary bg-opacity-10 p-4 rounded-circle mb-4 text-secondary">
                                <i className="bi bi-people-fill fs-1"></i>
                            </div>
                            <Card.Title className="h3 mb-3">Join Session</Card.Title>
                            <Card.Text className="text-muted mb-4">
                                Enter a session ID to join an existing collaboration.
                            </Card.Text>
                            <Button variant="outline-primary" size="lg" className="w-100 rounded-pill" onClick={() => setShowJoinModal(true)}>
                                Join Existing
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Join Session Modal */}
            <Modal show={showJoinModal} onHide={() => setShowJoinModal(false)} centered contentClassName="border-0 shadow-lg rounded-4">
                <Modal.Header closeButton className="border-0 pb-0">
                    <Modal.Title className="fw-bold">Join a Session</Modal.Title>
                </Modal.Header>
                <Modal.Body className="p-4">
                    <Form onSubmit={handleJoinSession}>
                        <Form.Group className="mb-4">
                            <Form.Label className="text-muted small fw-bold text-uppercase">Session ID</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="e.g. abc123xyz"
                                value={sessionIdInput}
                                onChange={(e) => setSessionIdInput(e.target.value)}
                                autoFocus
                                className="form-control-lg bg-light border-0"
                            />
                        </Form.Group>
                        <div className="d-grid gap-2">
                            <Button type="submit" variant="primary" size="lg" disabled={!sessionIdInput.trim()} className="rounded-pill">
                                Join Now
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default Home;
