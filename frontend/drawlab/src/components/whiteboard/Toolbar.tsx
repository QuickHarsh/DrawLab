import React, { useState } from 'react';
import { Button, Form, Modal, Toast, ToastContainer, ButtonGroup } from 'react-bootstrap';
import { ToolType } from '../../hooks/useWhiteboard';

interface ToolbarProps {
    color: string;
    setColor: (color: string) => void;
    brushSize: number;
    setBrushSize: (size: number) => void;
    toolType: ToolType;
    setToolType: (tool: ToolType) => void;
    undo: () => void;
    redo: () => void;
    clear: () => void;
    saveAsImage: () => void;
    saveAsPDF: () => void;
    canUndo: boolean;
    canRedo: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({
    color,
    setColor,
    brushSize,
    setBrushSize,
    toolType,
    setToolType,
    undo,
    redo,
    clear,
    saveAsImage,
    saveAsPDF,
    canUndo,
    canRedo,
}) => {
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [isCollapsed, setIsCollapsed] = useState<boolean>(() =>
        localStorage.getItem('drawlab_toolbarCollapsed') === 'true'
    );

    const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFFFFF'];

    const toggleCollapse = () => {
        const newState = !isCollapsed;
        setIsCollapsed(newState);
        localStorage.setItem('drawlab_toolbarCollapsed', String(newState));
    };

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        const sessionId = window.location.pathname.split('/').pop();

        try {
            const response = await fetch('http://localhost:5001/api/invite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: inviteEmail, sessionId }),
            });

            if (response.ok) {
                const data = await response.json();
                setToastMessage('Invitation sent! (Check backend console for Ethereal link)');
                setShowToast(true);
                setShowInviteModal(false);
                setInviteEmail('');
                if (data.previewUrl) {
                    console.log('Email Preview:', data.previewUrl);
                }
            } else {
                setToastMessage('Failed to send invitation.');
                setShowToast(true);
            }
        } catch (error) {
            setToastMessage('Error sending invitation.');
            setShowToast(true);
        }
    };

    const toolButtons = [
        { type: 'pencil' as ToolType, icon: 'bi-pencil-fill', label: 'Pencil', variant: 'primary' },
        { type: 'highlighter' as ToolType, icon: 'bi-paint-bucket', label: 'Highlighter', variant: 'warning' },
        { type: 'eraser' as ToolType, icon: 'bi-eraser-fill', label: 'Eraser', variant: 'secondary' },
    ];

    const shapeButtons = [
        { type: 'rectangle' as ToolType, icon: 'bi-square', label: 'Rectangle' },
        { type: 'circle' as ToolType, icon: 'bi-circle', label: 'Circle' },
        { type: 'triangle' as ToolType, icon: 'bi-triangle', label: 'Triangle' },
        { type: 'line' as ToolType, icon: 'bi-slash-lg', label: 'Line' },
    ];

    return (
        <>
            {/* Collapsed State - Small Expand Button */}
            {isCollapsed && (
                <Button
                    variant="primary"
                    className="position-absolute top-50 start-0 translate-middle-y ms-3 rounded-circle shadow d-flex align-items-center justify-content-center"
                    style={{ width: '48px', height: '48px', zIndex: 100 }}
                    onClick={toggleCollapse}
                    title="Expand Toolbar"
                >
                    <i className="bi bi-chevron-right fs-5"></i>
                </Button>
            )}

            {/* Expanded State - Full Toolbar */}
            {!isCollapsed && (
                <div
                    className="position-absolute top-50 start-0 translate-middle-y ms-3 p-3 bg-white rounded shadow glass d-flex flex-column gap-3"
                    style={{
                        zIndex: 100,
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        animation: 'slideInLeft 0.3s ease-out'
                    }}
                >
                    {/* Close Button */}
                    <div className="d-flex justify-content-between align-items-center pb-2 border-bottom">
                        <small className="text-muted fw-bold">Toolbar</small>
                        <Button
                            variant="link"
                            size="sm"
                            onClick={toggleCollapse}
                            title="Collapse Toolbar"
                            className="p-0 text-secondary"
                        >
                            <i className="bi bi-chevron-left fs-5"></i>
                        </Button>
                    </div>
                    {/* Drawing Tools */}
                    <div className="d-flex flex-column gap-2">
                        <small className="text-muted fw-bold text-center">Drawing Tools</small>
                        {toolButtons.map(tool => (
                            <Button
                                key={tool.type}
                                variant={toolType === tool.type ? tool.variant : 'outline-secondary'}
                                size="sm"
                                onClick={() => setToolType(tool.type)}
                                title={tool.label}
                                className="d-flex align-items-center justify-content-center"
                                style={{ minWidth: '40px', height: '40px' }}
                            >
                                <i className={`bi ${tool.icon}`}></i>
                            </Button>
                        ))}
                    </div>

                    <hr className="my-1" />

                    {/* Shapes */}
                    <div className="d-flex flex-column gap-2">
                        <small className="text-muted fw-bold text-center">Shapes</small>
                        <div className="d-flex flex-wrap gap-1" style={{ maxWidth: '100px' }}>
                            {shapeButtons.map(shape => (
                                <Button
                                    key={shape.type}
                                    variant={toolType === shape.type ? 'primary' : 'outline-secondary'}
                                    size="sm"
                                    onClick={() => setToolType(shape.type)}
                                    title={shape.label}
                                    className="d-flex align-items-center justify-content-center"
                                    style={{ width: '40px', height: '40px' }}
                                >
                                    <i className={`bi ${shape.icon}`}></i>
                                </Button>
                            ))}
                        </div>
                    </div>

                    <hr className="my-1" />

                    {/* Sticky Notes */}
                    <div className="d-flex flex-column gap-2">
                        <small className="text-muted fw-bold text-center">Notes</small>
                        <Button
                            variant={toolType === 'sticky-note' ? 'warning' : 'outline-secondary'}
                            size="sm"
                            onClick={() => setToolType('sticky-note')}
                            title="Sticky Note"
                            className="d-flex align-items-center justify-content-center"
                            style={{ minWidth: '40px', height: '40px' }}
                        >
                            <i className="bi bi-sticky-fill"></i>
                        </Button>
                    </div>

                    <hr className="my-1" />

                    {/* Color Picker */}
                    <div className="d-flex flex-column gap-2">
                        <small className="text-muted fw-bold text-center">Colors</small>
                        <div className="d-flex flex-wrap gap-1" style={{ width: '60px' }}>
                            {colors.map((c) => (
                                <div
                                    key={c}
                                    onClick={() => setColor(c)}
                                    className="rounded-circle border"
                                    style={{
                                        width: '24px',
                                        height: '24px',
                                        backgroundColor: c,
                                        cursor: 'pointer',
                                        border: color === c ? '2px solid #000' : '1px solid #ddd',
                                        transform: color === c ? 'scale(1.1)' : 'scale(1)',
                                        transition: 'transform 0.1s',
                                    }}
                                />
                            ))}
                            <input
                                type="color"
                                value={color}
                                onChange={(e) => setColor(e.target.value)}
                                style={{ width: '24px', height: '24px', padding: 0, border: 'none', background: 'none' }}
                            />
                        </div>
                    </div>

                    <hr className="my-1" />

                    {/* Brush Size */}
                    <div className="d-flex flex-column align-items-center">
                        <small className="text-muted fw-bold text-center mb-2">Size</small>
                        <i className="bi bi-circle-fill mb-1" style={{ fontSize: `${Math.max(8, brushSize / 2)}px` }}></i>
                        <input
                            type="range"
                            min="1"
                            max="50"
                            value={brushSize}
                            onChange={(e) => setBrushSize(parseInt(e.target.value))}
                            className="form-range"
                            style={{ width: '100px', transform: 'rotate(-90deg)', margin: '40px 0' }}
                        />
                    </div>

                    <hr className="my-1" />

                    {/* Actions */}
                    <div className="d-flex flex-column gap-2">
                        <small className="text-muted fw-bold text-center">Actions</small>
                        <Button variant="light" size="sm" onClick={undo} disabled={!canUndo} title="Undo">
                            <i className="bi bi-arrow-counterclockwise"></i>
                        </Button>
                        <Button variant="light" size="sm" onClick={redo} disabled={!canRedo} title="Redo">
                            <i className="bi bi-arrow-clockwise"></i>
                        </Button>
                        <Button variant="light" size="sm" onClick={clear} title="Clear Board" className="text-danger">
                            <i className="bi bi-trash"></i>
                        </Button>
                        <Button variant="light" size="sm" onClick={saveAsImage} title="Save as Image">
                            <i className="bi bi-file-image"></i>
                        </Button>
                        <Button variant="light" size="sm" onClick={saveAsPDF} title="Save as PDF">
                            <i className="bi bi-file-pdf"></i>
                        </Button>
                        <Button variant="primary" size="sm" onClick={() => setShowInviteModal(true)} title="Invite User">
                            <i className="bi bi-envelope-plus"></i>
                        </Button>
                    </div>
                </div>
            )}

            {/* Invite Modal */}
            <Modal show={showInviteModal} onHide={() => setShowInviteModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Invite Collaborator</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleInvite}>
                        <Form.Group className="mb-3">
                            <Form.Label>Email Address</Form.Label>
                            <Form.Control
                                type="email"
                                placeholder="colleague@example.com"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                required
                            />
                        </Form.Group>
                        <div className="d-flex justify-content-end gap-2">
                            <Button variant="secondary" onClick={() => setShowInviteModal(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" variant="primary">
                                Send Invite
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>

            {/* Toast Notification */}
            <ToastContainer position="top-end" className="p-3">
                <Toast onClose={() => setShowToast(false)} show={showToast} delay={3000} autohide>
                    <Toast.Header>
                        <strong className="me-auto">Notification</strong>
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </>
    );
};

export default Toolbar;
