import React from 'react';
import { Navbar, Container, Nav, Button } from 'react-bootstrap';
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
        <Navbar expand="lg" className="glass sticky-top py-3 mb-0 border-bottom border-white border-opacity-50">
            <Container>
                <Navbar.Brand as={Link} to="/dashboard" className="fw-bold fs-4 d-flex align-items-center gap-2">
                    <div className="bg-primary text-white rounded-3 p-1 d-flex align-items-center justify-content-center shadow-sm"
                        style={{ width: '36px', height: '36px' }}>
                        <i className="bi bi-palette-fill" style={{ fontSize: '1.1rem' }}></i>
                    </div>
                    <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 700, letterSpacing: '-0.02em', color: '#1f2937' }}>
                        DrawLab
                    </span>
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" className="border-0 shadow-none" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="ms-auto align-items-center gap-3">
                        {isAuthenticated ? (
                            <>
                                <Nav.Link as={Link} to="/dashboard" className="fw-medium text-secondary hover-text-primary transition-all">Dashboard</Nav.Link>
                                <div className="d-flex align-items-center gap-2 bg-white px-3 py-1.5 rounded-pill shadow-sm border border-light">
                                    <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center text-white fw-bold shadow-sm"
                                        style={{ width: '30px', height: '30px', fontSize: '0.85rem' }}>
                                        {username?.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="fw-medium small text-dark">{username}</span>
                                </div>
                                <Button variant="light" size="sm" onClick={handleLogout} className="rounded-pill px-3 border text-danger hover-bg-light">
                                    <i className="bi bi-box-arrow-right me-1"></i> Logout
                                </Button>
                            </>
                        ) : (
                            <Button variant="primary" onClick={() => navigate('/login')} className="rounded-pill px-4 shadow-sm">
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
