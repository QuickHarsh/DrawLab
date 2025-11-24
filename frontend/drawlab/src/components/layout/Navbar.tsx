import React from 'react';
import { Navbar, Container, Nav, Button, Badge } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const AppNavbar: React.FC = () => {
    const { isAuthenticated, logout, username } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <Navbar expand="lg" className="glass sticky-top py-3 mb-4">
            <Container>
                <Navbar.Brand as={Link} to="/home" className="fw-bold fs-4 d-flex align-items-center gap-2">
                    <div className="bg-primary text-white rounded p-1 d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                        <i className="bi bi-palette-fill" style={{ fontSize: '1rem' }}></i>
                    </div>
                    <span style={{ background: 'linear-gradient(to right, #4f46e5, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        DrawLab
                    </span>
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto align-items-center gap-3">
                        {isAuthenticated ? (
                            <>
                                <Nav.Link as={Link} to="/home" className="fw-medium text-dark">Dashboard</Nav.Link>
                                <div className="d-flex align-items-center gap-2 bg-white px-3 py-1 rounded-pill shadow-sm border">
                                    <div className="bg-light rounded-circle d-flex align-items-center justify-content-center text-primary fw-bold" style={{ width: '28px', height: '28px', fontSize: '0.8rem' }}>
                                        {username?.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="fw-medium small">{username}</span>
                                </div>
                                <Button variant="outline-danger" size="sm" onClick={handleLogout} className="rounded-pill px-3">
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <Button variant="primary" onClick={() => navigate('/login')} className="rounded-pill px-4">
                                Login
                            </Button>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
};

export default AppNavbar;
