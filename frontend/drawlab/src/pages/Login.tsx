import React, { useEffect } from 'react';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard');
        }
    }, [isAuthenticated, navigate]);

    return (
        <Container className="vh-100 d-flex align-items-center justify-content-center">
            <Row>
                <Col>
                    <Card className="text-center shadow p-5" style={{ width: '24rem' }}>
                        <Card.Body className="p-4">
                            <div className="mb-4 text-primary">
                                <i className="bi bi-palette-fill display-1"></i>
                            </div>
                            <h2 className="mb-3 fw-bold">Welcome to DrawLab</h2>
                            <p className="mb-4 text-muted">
                                Unleash your creativity. Collaborate with your team in real-time on an infinite canvas.
                            </p>
                            <Button
                                variant="primary"
                                size="lg"
                                className="w-100 rounded-pill shadow-sm fw-bold py-3"
                                onClick={login}
                            >
                                <i className="bi bi-stars me-2"></i>
                                Start Creating Free
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Login;
