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
                        <Card.Body>
                            <h2 className="mb-4">DrawLab</h2>
                            <p className="mb-4">Please sign in to continue to the whiteboard.</p>
                            <Button variant="primary" size="lg" className="w-100" onClick={login}>
                                Login with Keycloak
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default Login;
