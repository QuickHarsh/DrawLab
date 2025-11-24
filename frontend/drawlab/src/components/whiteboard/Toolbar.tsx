import React from 'react';
import { Button, ButtonGroup, Form, OverlayTrigger, Tooltip } from 'react-bootstrap';

interface ToolbarProps {
    color: string;
    setColor: (color: string) => void;
    brushSize: number;
    setBrushSize: (size: number) => void;
    undo: () => void;
    redo: () => void;
    clear: () => void;
    saveAsImage: () => void;
    saveAsPDF: () => void;
    canUndo: boolean;
    canRedo: boolean;
}

const COLORS = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFFFFF'];

const Toolbar: React.FC<ToolbarProps> = ({
    color,
    setColor,
    brushSize,
    setBrushSize,
    undo,
    redo,
    clear,
    saveAsImage,
    saveAsPDF,
    canUndo,
    canRedo,
}) => {
    return (
        <div className="position-fixed top-50 start-0 translate-middle-y ms-3 p-3 bg-white shadow rounded d-flex flex-column gap-3" style={{ zIndex: 1000, minWidth: '60px' }}>

            {/* Colors */}
            <div className="d-flex flex-column gap-2 align-items-center">
                <small className="text-muted" style={{ fontSize: '0.7rem' }}>Color</small>
                {COLORS.map((c) => (
                    <button
                        key={c}
                        className={`btn rounded-circle p-0 border ${color === c ? 'border-primary border-3' : 'border-secondary'}`}
                        style={{ width: '24px', height: '24px', backgroundColor: c }}
                        onClick={() => setColor(c)}
                        title={c}
                    />
                ))}
                <input
                    type="color"
                    className="form-control form-control-color p-0 border-0"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    title="Custom Color"
                    style={{ width: '28px', height: '28px' }}
                />
            </div>

            <hr className="my-1" />

            {/* Brush Size */}
            <div className="d-flex flex-column align-items-center">
                <small className="text-muted" style={{ fontSize: '0.7rem' }}>Size</small>
                <Form.Range
                    min={1}
                    max={50}
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value))}
                    style={{ width: '100px', transform: 'rotate(-90deg)', margin: '40px 0' }}
                />
                <div
                    className="rounded-circle bg-dark mt-2"
                    style={{ width: brushSize, height: brushSize, minWidth: 2, minHeight: 2, maxWidth: 24, maxHeight: 24 }}
                ></div>
            </div>

            <hr className="my-1" />

            {/* Actions */}
            <div className="d-flex flex-column gap-2">
                <OverlayTrigger placement="right" overlay={<Tooltip>Undo</Tooltip>}>
                    <Button variant="light" size="sm" onClick={undo} disabled={!canUndo}>
                        <i className="bi bi-arrow-counterclockwise"></i> ↩
                    </Button>
                </OverlayTrigger>

                <OverlayTrigger placement="right" overlay={<Tooltip>Redo</Tooltip>}>
                    <Button variant="light" size="sm" onClick={redo} disabled={!canRedo}>
                        <i className="bi bi-arrow-clockwise"></i> ↪
                    </Button>
                </OverlayTrigger>

                <OverlayTrigger placement="right" overlay={<Tooltip>Clear Board</Tooltip>}>
                    <Button variant="danger" size="sm" onClick={clear}>
                        <i className="bi bi-trash"></i> 🗑
                    </Button>
                </OverlayTrigger>
            </div>

            <hr className="my-1" />

            {/* Export */}
            <div className="d-flex flex-column gap-2">
                <OverlayTrigger placement="right" overlay={<Tooltip>Save Image</Tooltip>}>
                    <Button variant="outline-success" size="sm" onClick={saveAsImage}>
                        IMG
                    </Button>
                </OverlayTrigger>
                <OverlayTrigger placement="right" overlay={<Tooltip>Save PDF</Tooltip>}>
                    <Button variant="outline-danger" size="sm" onClick={saveAsPDF}>
                        PDF
                    </Button>
                </OverlayTrigger>
            </div>

        </div>
    );
};

export default Toolbar;
