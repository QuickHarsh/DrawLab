import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Container, Row, Col, Modal, Form, Placeholder } from 'react-bootstrap';
import { whiteboardService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface Whiteboard {
    id: string;
    name: string;
    updatedAt: string;
    ownerId: string;
}

const Dashboard: React.FC = () => {
    const [whiteboards, setWhiteboards] = useState<Whiteboard[]>([]);
    const [loading, setLoading] = useState(true);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [joinSessionId, setJoinSessionId] = useState('');
    const navigate = useNavigate();
    const { userId } = useAuth();

    useEffect(() => {
        loadWhiteboards();
    }, []);

    const loadWhiteboards = async () => {
        try {
            const response = await whiteboardService.getAll();
            setWhiteboards(response.data);
        } catch (error) {
            console.error('Error loading whiteboards:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateNew = async () => {
        try {
            const name = `Untitled Board ${new Date().toLocaleDateString()}`;
            const response = await whiteboardService.create(name);
            navigate(`/board/${response.data.id}`);
        } catch (error) {
            console.error('Error creating whiteboard:', error);
        }
    };

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this whiteboard? This action cannot be undone.')) {
            try {
                await whiteboardService.delete(id);
                setWhiteboards(whiteboards.filter(board => board.id !== id));
            } catch (error) {
                console.error('Error deleting whiteboard:', error);
                alert('Failed to delete whiteboard');
            }
        }
    };

    const handleOpen = (id: string) => {
        navigate(`/board/${id}`);
    };

    const handleJoinSession = () => {
        if (joinSessionId.trim()) {
            navigate(`/board/${joinSessionId.trim()}`);
            setShowJoinModal(false);
            setJoinSessionId('');
        }
    };

    const SkeletonCard = () => (
        <Card className="h-100 shadow-sm border-0 rounded-4 overflow-hidden">
            <Card.Body className="p-4">
                <Placeholder as={Card.Title} animation="glow" className="mb-3">
                    <Placeholder xs={8} />
                </Placeholder>
                <Placeholder as={Card.Text} animation="glow">
                    <Placeholder xs={5} />
                </Placeholder>
                <div className="mt-4 text-end">
                    <Placeholder.Button variant="primary" xs={4} size="sm" />
                </div>
            </Card.Body>
        </Card>
    );

    return (
        <div className="h-100 overflow-auto">
            <Container className="py-5">
                <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-5 fade-in-up">
                    <div className="mb-3 mb-md-0">
                        <h1 className="fw-bold mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>My Whiteboards</h1>
                        <p className="text-muted mb-0">Manage your collaborative sessions</p>
                    </div>
                    <div className="d-flex gap-3">
                        <Button variant="light" className="shadow-sm border-0 text-primary fw-medium px-4 py-2 rounded-pill hover-lift" onClick={() => setShowJoinModal(true)}>
                            <i className="bi bi-box-arrow-in-right me-2"></i>
                            Join Session
                        </Button>
                        <Button variant="primary" className="shadow-lg px-4 py-2 rounded-pill hover-lift" onClick={handleCreateNew}>
                            <i className="bi bi-plus-lg me-2"></i>
                            New Whiteboard
                        </Button>
                    </div>
                </div>

                <Row xs={1} md={2} lg={3} className="g-4">
                    {loading ? (
                        Array.from({ length: 3 }).map((_, idx) => (
                            <Col key={idx}>
                                <SkeletonCard />
                            </Col>
                        ))
                    ) : (
                        <>
                            {whiteboards.map((board, idx) => (
                                <Col key={board.id} className="fade-in-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                                    <Card
                                        className="h-100 shadow-sm border-0 rounded-4 hover-lift glass transition-all"
                                        style={{ cursor: 'pointer', background: 'rgba(255, 255, 255, 0.6)' }}
                                        onClick={() => handleOpen(board.id)}
                                    >
                                        <Card.Body className="p-4 d-flex flex-column justify-content-between">
                                            <div>
                                                <div className="d-flex justify-content-between align-items-start mb-3">
                                                    <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                                        <i className="bi bi-easel2-fill fs-4"></i>
                                                    </div>
                                                    <div className="d-flex gap-2 align-items-center">
                                                        <span className="badge bg-light text-secondary border rounded-pill fw-normal px-3 py-2">
                                                            v1.0
                                                        </span>
                                                        {userId === board.ownerId && (
                                                            <Button
                                                                variant="light"
                                                                size="sm"
                                                                className="rounded-circle text-danger hover-bg-danger-light border-0"
                                                                style={{ width: '32px', height: '32px' }}
                                                                onClick={(e) => handleDelete(e, board.id)}
                                                                title="Delete Whiteboard"
                                                            >
                                                                <i className="bi bi-trash"></i>
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                                <Card.Title className="fw-bold fs-5 mb-2 text-dark">{board.name}</Card.Title>
                                                <Card.Text className="text-muted small">
                                                    <i className="bi bi-clock me-1"></i>
                                                    Edited {new Date(board.updatedAt).toLocaleDateString()}
                                                </Card.Text>
                                            </div>
                                            <div className="mt-4 pt-3 border-top border-light d-flex justify-content-between align-items-center">
                                                <div className="d-flex -space-x-2">
                                                    {/* Placeholder for collaborators avatars */}
                                                    <div className="rounded-circle bg-secondary border border-2 border-white" style={{ width: '24px', height: '24px' }}></div>
                                                </div>
                                                <Button variant="link" className="text-primary p-0 text-decoration-none fw-medium">
                                                    Open Board <i className="bi bi-arrow-right ms-1"></i>
                                                </Button>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))}

                            {whiteboards.length === 0 && (
                                <Col xs={12}>
                                    <div className="text-center py-5 fade-in-up">
                                        <div className="bg-white rounded-circle shadow-sm d-inline-flex align-items-center justify-content-center mb-4 p-4" style={{ width: '120px', height: '120px' }}>
                                            <i className="bi bi-journal-plus text-primary opacity-50 display-4"></i>
                                        </div>
                                        <h3 className="fw-bold text-dark">No whiteboards yet</h3>
                                        <p className="text-muted mb-4">Create your first whiteboard to start collaborating!</p>
                                        <Button variant="primary" size="lg" className="rounded-pill px-5 shadow-lg hover-lift" onClick={handleCreateNew}>
                                            Create Now
                                        </Button>
                                    </div>
                                </Col>
                            )}
                        </>
                    )}
                </Row>

                {/* Join Session Modal */}
                <Modal show={showJoinModal} onHide={() => setShowJoinModal(false)} centered contentClassName="border-0 shadow-lg rounded-4 glass">
                    <Modal.Header closeButton className="border-0 pb-0">
                        <Modal.Title className="fw-bold">Join Session</Modal.Title>
                    </Modal.Header>
                    <Modal.Body className="pt-2 pb-4">
                        <p className="text-muted small mb-4">Enter the unique session ID shared by your collaborator.</p>
                        <Form>
                            <Form.Group className="mb-3">
                                <Form.Label className="fw-medium small text-uppercase text-secondary">Session ID</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="e.g. 123e4567-e89b..."
                                    value={joinSessionId}
                                    onChange={(e) => setJoinSessionId(e.target.value)}
                                    autoFocus
                                    className="py-2 rounded-3 border-light bg-light"
                                />
                            </Form.Group>
                        </Form>
                    </Modal.Body>
                    <Modal.Footer className="border-0 pt-0">
                        <Button variant="light" onClick={() => setShowJoinModal(false)} className="rounded-pill px-4">
                            Cancel
                        </Button>
                        <Button variant="primary" onClick={handleJoinSession} disabled={!joinSessionId.trim()} className="rounded-pill px-4 shadow-sm">
                            Join Now
                        </Button>
                    </Modal.Footer>
                </Modal>
            </Container>
        </div>
    );
};

export default Dashboard;
