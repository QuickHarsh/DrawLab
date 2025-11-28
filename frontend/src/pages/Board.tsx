import React from 'react';
import { useParams } from 'react-router-dom';
import { Button, Toast, ToastContainer } from 'react-bootstrap';
import Whiteboard from '../components/whiteboard/Whiteboard';
import ChatBox from '../components/chat/ChatBox';

const Board: React.FC = () => {
    const { sessionId } = useParams<{ sessionId: string }>();
    const [showToast, setShowToast] = React.useState(false);

    const handleCopySessionId = () => {
        if (sessionId) {
            navigator.clipboard.writeText(sessionId);
            setShowToast(true);
        }
    };

    return (
        <div className="h-100 d-flex flex-column overflow-hidden">
            <div className="flex-grow-1 position-relative">
                <Whiteboard />
                <ChatBox />
                <div className="position-absolute top-0 end-0 p-3" style={{ zIndex: 100 }}>
                    <div className="bg-white p-2 rounded shadow-sm d-flex align-items-center gap-2 border">
                        <span className="fw-bold text-muted small">Session:</span>
                        <code className="text-primary">{sessionId}</code>
                        <Button
                            variant="outline-secondary"
                            size="sm"
                            className="ms-1 py-0 px-2"
                            onClick={handleCopySessionId}
                            title="Copy Session ID"
                        >
                            <i className="bi bi-clipboard"></i>
                        </Button>
                    </div>
                </div>
            </div>

            <ToastContainer position="top-center" className="p-3" style={{ zIndex: 1050 }}>
                <Toast onClose={() => setShowToast(false)} show={showToast} delay={2000} autohide bg="success">
                    <Toast.Body className="text-white text-center fw-bold">
                        <i className="bi bi-check-circle me-2"></i>
                        Session ID Copied!
                    </Toast.Body>
                </Toast>
            </ToastContainer>
        </div>
    );
};

export default Board;
