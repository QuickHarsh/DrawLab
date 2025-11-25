import React from 'react';
import { useWhiteboard } from '../../hooks/useWhiteboard';
import Toolbar from './Toolbar';
import CursorOverlay from './CursorOverlay';
import PageNavigation from './PageNavigation';

const Whiteboard: React.FC = () => {
    const {
        canvasRef,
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
        cursors,
        currentPage,
        totalPages,
        nextPage,
        prevPage,
        goToPage,
        addPage,
        deletePage,
    } = useWhiteboard();

    return (
        <div className="position-relative w-100 h-100 overflow-hidden bg-light">
            <Toolbar
                color={color}
                setColor={setColor}
                brushSize={brushSize}
                setBrushSize={setBrushSize}
                toolType={toolType}
                setToolType={setToolType}
                undo={undo}
                redo={redo}
                clear={clear}
                saveAsImage={saveAsImage}
                saveAsPDF={saveAsPDF}
                canUndo={canUndo}
                canRedo={canRedo}
            />
            <PageNavigation
                currentPage={currentPage}
                totalPages={totalPages}
                nextPage={nextPage}
                prevPage={prevPage}
                addPage={addPage}
                deletePage={deletePage}
            />
            <CursorOverlay cursors={cursors} />
            <canvas ref={canvasRef} className="d-block" />
        </div>
    );
};

export default Whiteboard;
