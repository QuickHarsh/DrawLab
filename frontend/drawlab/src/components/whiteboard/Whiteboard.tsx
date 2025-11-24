import React from 'react';
import { useWhiteboard } from '../../hooks/useWhiteboard';
import Toolbar from './Toolbar';
import CursorOverlay from './CursorOverlay';

const Whiteboard: React.FC = () => {
    const {
        canvasRef,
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
        cursors,
    } = useWhiteboard();

    return (
        <div className="position-relative w-100 h-100 overflow-hidden bg-light">
            <Toolbar
                color={color}
                setColor={setColor}
                brushSize={brushSize}
                setBrushSize={setBrushSize}
                undo={undo}
                redo={redo}
                clear={clear}
                saveAsImage={saveAsImage}
                saveAsPDF={saveAsPDF}
                canUndo={canUndo}
                canRedo={canRedo}
            />
            <CursorOverlay cursors={cursors} />
            <canvas ref={canvasRef} className="d-block" />
        </div>
    );
};

export default Whiteboard;
