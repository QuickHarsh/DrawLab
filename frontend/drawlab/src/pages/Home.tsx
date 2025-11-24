import React from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home: React.FC = () => {
    const navigate = useNavigate();
    const { username } = useAuth();

    const createSession = () => {
        const sessionId = Math.random().toString(36).substring(7);
        navigate(`/board/${sessionId}`);
    };

    return (
        <Container className="mt-5">
            <Row className="justify-content-center">
                <Col md={8} className="text-center">
                    <h1 className="mb-4">Welcome to DrawLab, {username}!</h1>
                    <p className="lead mb-5">
                        Real-time collaborative whiteboard with AI-powered image classification.
                    </p>

                    <Row className="g-4 justify-content-center">
                        <Col md={5}>
                            <Card className="h-100 shadow-sm">
                                <Card.Body className="d-flex flex-column justify-content-center align-items-center p-5">
                                    <Card.Title className="mb-4">New Session</Card.Title>
                                    <Button variant="primary" size="lg" onClick={createSession}>
                                        Create Whiteboard
                                    </Button>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={5}>
                            <Card className="h-100 shadow-sm">
                                <Card.Body className="d-flex flex-column justify-content-center align-items-center p-5">
                                    <Card.Title className="mb-4">Join Session</Card.Title>
                                    <div className="d-flex gap-2">
                                        <Button variant="outline-primary" size="lg">
                                            Join Existing
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Col>
            </Row>
        </Container>
    );
};

export default Home;
