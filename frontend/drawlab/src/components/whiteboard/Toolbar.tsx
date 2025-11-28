import React, { useState } from 'react';
import { Button, Modal, Form, Toast, ToastContainer, OverlayTrigger, Tooltip, Popover } from 'react-bootstrap';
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

    const colors = [
        '#000000', // Black
        '#64748b', // Slate
        '#ef4444', // Red
        '#f97316', // Orange
        '#f59e0b', // Amber
        '#84cc16', // Lime
        '#22c55e', // Green
        '#10b981', // Emerald
        '#14b8a6', // Teal
        '#06b6d4', // Cyan
        '#0ea5e9', // Sky
        '#3b82f6', // Blue
        '#6366f1', // Indigo
        '#8b5cf6', // Violet
        '#a855f7', // Purple
        '#d946ef', // Fuchsia
        '#ec4899', // Pink
        '#f43f5e', // Rose
        '#ffffff', // White
    ];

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

    const renderTooltip = (props: any, text: string) => (
        <Tooltip id="button-tooltip" {...props}>
            {text}
        </Tooltip>
    );

    // --- Popovers ---

    const shapesPopover = (
        <Popover id="shapes-popover" className="border-0 shadow-lg glass">
            <Popover.Body className="p-2 d-flex gap-2">
                <Button variant={toolType === 'rectangle' ? 'primary' : 'light'} size="sm" onClick={() => { setToolType('rectangle'); document.body.click(); }} title="Rectangle"><i className="bi bi-square"></i></Button>
                <Button variant={toolType === 'circle' ? 'primary' : 'light'} size="sm" onClick={() => { setToolType('circle'); document.body.click(); }} title="Circle"><i className="bi bi-circle"></i></Button>
                <Button variant={toolType === 'triangle' ? 'primary' : 'light'} size="sm" onClick={() => { setToolType('triangle'); document.body.click(); }} title="Triangle"><i className="bi bi-triangle"></i></Button>
                <Button variant={toolType === 'line' ? 'primary' : 'light'} size="sm" onClick={() => { setToolType('line'); document.body.click(); }} title="Line"><i className="bi bi-slash-lg"></i></Button>
            </Popover.Body>
        </Popover>
    );

    const colorsPopover = (
        <Popover id="colors-popover" className="border-0 shadow-lg glass">
            <Popover.Body className="p-3">
                <div className="d-flex flex-wrap gap-2" style={{ width: '240px' }}>
                    {colors.map((c) => (
                        <div
                            key={c}
                            onClick={() => { setColor(c); document.body.click(); }}
                            className="rounded-circle border border-white shadow-sm"
                            style={{
                                width: '24px',
                                height: '24px',
                                backgroundColor: c,
                                cursor: 'pointer',
                                transform: color === c ? 'scale(1.2)' : 'scale(1)',
                                transition: 'transform 0.2s'
                            }}
                        />
                    ))}
                    <div
                        className="rounded-circle shadow-sm border border-white position-relative"
                        style={{
                            width: '24px',
                            height: '24px',
                            background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)',
                            cursor: 'pointer'
                        }}
                        title="Custom Color"
                    >
                        <input
                            type="color"
                            value={color}
                            onChange={(e) => setColor(e.target.value)}
                            className="position-absolute top-0 start-0 w-100 h-100 opacity-0"
                            style={{ cursor: 'pointer' }}
                        />
                    </div>
                </div>
            </Popover.Body>
        </Popover>
    );

    const sizePopover = (
        <Popover id="size-popover" className="border-0 shadow-lg glass">
            <Popover.Body className="p-3">
                <div className="d-flex align-items-center gap-2">
                    <i className="bi bi-circle-fill text-secondary opacity-50" style={{ fontSize: '8px' }}></i>
                    <input
                        type="range"
                        min="1"
                        max="50"
                        value={brushSize}
                        onChange={(e) => setBrushSize(parseInt(e.target.value))}
                        className="form-range"
                        style={{ width: '150px' }}
                    />
                    <i className="bi bi-circle-fill text-secondary opacity-50" style={{ fontSize: '16px' }}></i>
                </div>
                <div className="text-center text-muted small mt-1">{brushSize}px</div>
            </Popover.Body>
        </Popover>
    );

    const moreActionsPopover = (
        <Popover id="more-actions-popover" className="border-0 shadow-lg glass">
            <Popover.Body className="p-2 d-flex flex-column gap-2">
                <Button variant="light" size="sm" onClick={() => { saveAsImage(); document.body.click(); }} className="text-start"><i className="bi bi-file-image me-2"></i>Save as Image</Button>
                <Button variant="light" size="sm" onClick={() => { saveAsPDF(); document.body.click(); }} className="text-start"><i className="bi bi-file-pdf me-2"></i>Save as PDF</Button>
                <hr className="my-1" />
                <Button variant="light" size="sm" onClick={() => { clear(); document.body.click(); }} className="text-start text-danger"><i className="bi bi-trash me-2"></i>Clear Board</Button>
            </Popover.Body>
        </Popover>
    );

    // --- Components ---

    const ToolButton = ({ type, icon, label, active = false, onClick }: any) => (
        <OverlayTrigger placement="right" overlay={(props) => renderTooltip(props, label)}>
            <Button
                variant={active ? 'primary' : 'light'}
                className={`d-flex align-items-center justify-content-center border-0 shadow-sm ${active ? 'text-white' : 'text-secondary'}`}
                onClick={onClick}
                style={{
                    width: '42px',
                    height: '42px',
                    transition: 'all 0.2s ease',
                    transform: active ? 'scale(1.1)' : 'scale(1)',
                }}
            >
                <i className={`bi ${icon} fs-5`}></i>
            </Button>
        </OverlayTrigger>
    );

    return (
        <>
            {/* Collapsed State */}
            {isCollapsed && (
                <OverlayTrigger placement="right" overlay={(props) => renderTooltip(props, "Expand Toolbar")}>
                    <Button
                        variant="white"
                        className="position-absolute top-50 start-0 translate-middle-y ms-4 rounded-circle shadow glass d-flex align-items-center justify-content-center border-0 text-primary"
                        style={{ width: '56px', height: '56px', zIndex: 100, transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)' }}
                        onClick={toggleCollapse}
                    >
                        <i className="bi bi-palette-fill fs-4"></i>
                    </Button>
                </OverlayTrigger>
            )}

            {/* Expanded State - Compact Floating Dock */}
            {!isCollapsed && (
                <div
                    className="position-absolute top-50 start-0 translate-middle-y ms-4 p-2 rounded-4 shadow-lg glass d-flex flex-column gap-2"
                    style={{
                        zIndex: 100,
                        width: '60px',
                        animation: 'slideInLeft 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                    }}
                >
                    {/* Collapse */}
                    <Button variant="link" className="p-0 text-secondary opacity-50 hover-opacity-100 align-self-center mb-1" onClick={toggleCollapse}>
                        <i className="bi bi-chevron-left"></i>
                    </Button>

                    {/* Main Tools */}
                    <ToolButton type="pencil" icon="bi-pencil-fill" label="Pencil" active={toolType === 'pencil'} onClick={() => setToolType('pencil')} />
                    <ToolButton type="highlighter" icon="bi-brush-fill" label="Highlighter" active={toolType === 'highlighter'} onClick={() => setToolType('highlighter')} />
                    <ToolButton type="fill" icon="bi-paint-bucket" label="Fill Background" active={toolType === 'fill'} onClick={() => setToolType('fill')} />
                    <ToolButton type="eraser" icon="bi-eraser-fill" label="Eraser" active={toolType === 'eraser'} onClick={() => setToolType('eraser')} />

                    <div className="border-bottom border-secondary border-opacity-10 mx-1"></div>

                    {/* Popover Triggers */}
                    <OverlayTrigger trigger="click" placement="right" overlay={shapesPopover} rootClose>
                        <Button variant={['rectangle', 'circle', 'triangle', 'line'].includes(toolType) ? 'primary' : 'light'} className="d-flex align-items-center justify-content-center border-0 shadow-sm text-secondary" style={{ width: '42px', height: '42px' }}>
                            <i className="bi bi-grid-1x2-fill fs-5"></i>
                        </Button>
                    </OverlayTrigger>

                    <ToolButton type="sticky-note" icon="bi-sticky-fill" label="Note" active={toolType === 'sticky-note'} onClick={() => setToolType('sticky-note')} />

                    <div className="border-bottom border-secondary border-opacity-10 mx-1"></div>

                    <OverlayTrigger trigger="click" placement="right" overlay={colorsPopover} rootClose>
                        <div className="rounded-circle shadow-sm border border-2 border-white mx-auto" style={{ width: '32px', height: '32px', backgroundColor: color, cursor: 'pointer' }} title="Color" />
                    </OverlayTrigger>

                    <OverlayTrigger trigger="click" placement="right" overlay={sizePopover} rootClose>
                        <Button variant="light" className="d-flex align-items-center justify-content-center border-0 shadow-sm text-secondary" style={{ width: '42px', height: '42px' }}>
                            <div className="rounded-circle bg-secondary" style={{ width: Math.min(24, Math.max(4, brushSize / 2)) + 'px', height: Math.min(24, Math.max(4, brushSize / 2)) + 'px' }}></div>
                        </Button>
                    </OverlayTrigger>

                    <div className="border-bottom border-secondary border-opacity-10 mx-1"></div>

                    {/* Actions */}
                    <ToolButton icon="bi-arrow-counterclockwise" label="Undo" onClick={undo} active={false} />
                    <ToolButton icon="bi-arrow-clockwise" label="Redo" onClick={redo} active={false} />

                    <OverlayTrigger trigger="click" placement="right" overlay={moreActionsPopover} rootClose>
                        <Button variant="light" className="d-flex align-items-center justify-content-center border-0 shadow-sm text-secondary" style={{ width: '42px', height: '42px' }}>
                            <i className="bi bi-three-dots-vertical"></i>
                        </Button>
                    </OverlayTrigger>

                    <Button variant="primary" className="d-flex align-items-center justify-content-center border-0 shadow-sm text-white mt-1" style={{ width: '42px', height: '42px' }} onClick={() => setShowInviteModal(true)} title="Invite">
                        <i className="bi bi-envelope-plus"></i>
                    </Button>
                </div>
            )}

            {/* Invite Modal */}
            <Modal show={showInviteModal} onHide={() => setShowInviteModal(false)} centered contentClassName="border-0 shadow-lg rounded-4">
                <Modal.Header closeButton className="border-0 pb-0">
                    <Modal.Title className="fw-bold">Invite Collaborator</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p className="text-muted mb-4">Share this whiteboard with your team to collaborate in real-time.</p>
                    <Form onSubmit={handleInvite}>
                        <Form.Group className="mb-4">
                            <Form.Label className="fw-medium">Email Address</Form.Label>
                            <Form.Control
                                type="email"
                                placeholder="colleague@example.com"
                                value={inviteEmail}
                                onChange={(e) => setInviteEmail(e.target.value)}
                                required
                                className="py-2 rounded-3"
                                autoFocus
                            />
                        </Form.Group>
                        <div className="d-flex justify-content-end gap-2">
                            <Button variant="light" onClick={() => setShowInviteModal(false)} className="rounded-3 px-4">
                                Cancel
                            </Button>
                            <Button type="submit" variant="primary" className="rounded-3 px-4">
                                Send Invite
                            </Button>
                        </div>
                    </Form>
                </Modal.Body>
            </Modal>

            {/* Toast Notification */}
            <ToastContainer position="top-end" className="p-3" style={{ zIndex: 1050 }}>
                <Toast onClose={() => setShowToast(false)} show={showToast} delay={3000} autohide className="border-0 shadow-lg rounded-3">
                    <Toast.Header className="border-0 rounded-top-3">
                        <strong className="me-auto">Notification</strong>
                    </Toast.Header>
                    <Toast.Body>{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </>
    );
};

export default Toolbar;
