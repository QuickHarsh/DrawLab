import { useEffect, useRef, useState, useCallback } from 'react';
import * as fabric from 'fabric';
import jsPDF from 'jspdf';
import { io, Socket } from 'socket.io-client';
import { useParams } from 'react-router-dom';

interface UseWhiteboardReturn {
    canvasRef: React.RefObject<HTMLCanvasElement | null>;
    fabricCanvas: fabric.Canvas | null;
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
    cursors: CursorData[];
    username: string;
}

interface CursorData {
    userId: string;
    username: string;
    x: number;
    y: number;
    color: string;
}

const generateRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
};

export const useWhiteboard = (): UseWhiteboardReturn => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [fabricCanvas, setFabricCanvas] = useState<fabric.Canvas | null>(null);

    // Load preferences from localStorage
    const [color, setColorState] = useState<string>(() => localStorage.getItem('drawlab_color') || '#000000');
    const [brushSize, setBrushSizeState] = useState<number>(() => parseInt(localStorage.getItem('drawlab_brushSize') || '5'));

    const socketRef = useRef<Socket | null>(null);
    const { sessionId } = useParams<{ sessionId: string }>();
    const isRemoteDrawing = useRef<boolean>(false);

    // Cursor State
    const [cursors, setCursors] = useState<CursorData[]>([]);
    const [username] = useState<string>(() => 'User-' + Math.floor(Math.random() * 1000)); // Simple random username for now

    // History for Undo/Redo
    const [history, setHistory] = useState<string[]>([]);
    const [historyStep, setHistoryStep] = useState<number>(-1);
    const isNavigatingHistory = useRef<boolean>(false);

    // Persist preferences
    const setColor = (newColor: string) => {
        setColorState(newColor);
        localStorage.setItem('drawlab_color', newColor);
    };

    const setBrushSize = (newSize: number) => {
        setBrushSizeState(newSize);
        localStorage.setItem('drawlab_brushSize', newSize.toString());
    };

    // Initialize Canvas
    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = new fabric.Canvas(canvasRef.current, {
            isDrawingMode: true,
            width: window.innerWidth,
            height: window.innerHeight,
            backgroundColor: '#ffffff',
        });

        // Set initial brush
        const brush = new fabric.PencilBrush(canvas);
        brush.color = color;
        brush.width = brushSize;
        canvas.freeDrawingBrush = brush;

        setFabricCanvas(canvas);

        // Initial state for history
        const initialState = JSON.stringify(canvas.toJSON());
        setHistory([initialState]);
        setHistoryStep(0);

        // Handle Resize
        const handleResize = () => {
            canvas.setDimensions({
                width: window.innerWidth,
                height: window.innerHeight,
            });
        };

        window.addEventListener('resize', handleResize);

        return () => {
            canvas.dispose();
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    // Initialize Socket
    useEffect(() => {
        socketRef.current = io('http://localhost:5001');

        if (sessionId) {
            socketRef.current.emit('join-session', sessionId);
        }

        return () => {
            socketRef.current?.disconnect();
        };
    }, [sessionId]);

    // Socket Event Listeners
    useEffect(() => {
        if (!fabricCanvas || !socketRef.current) return;

        const socket = socketRef.current;

        socket.on('draw', (data: { path: any; color: string; width: number }) => {
            isRemoteDrawing.current = true;
            fabric.util.enlivenObjects([data.path], {
                reviver: (o: any) => o,
            }).then((objects: any[]) => {
                objects.forEach((obj) => {
                    obj.stroke = data.color;
                    obj.strokeWidth = data.width;
                    fabricCanvas.add(obj);
                });
                fabricCanvas.renderAll();
                isRemoteDrawing.current = false;
            });
        });

        socket.on('clear', () => {
            isRemoteDrawing.current = true;
            fabricCanvas.clear();
            fabricCanvas.backgroundColor = '#ffffff';
            fabricCanvas.renderAll();
            isRemoteDrawing.current = false;
        });

        socket.on('cursor-move', (data: CursorData) => {
            setCursors((prev) => {
                const existing = prev.find((c) => c.userId === data.userId);
                if (existing) {
                    return prev.map((c) => (c.userId === data.userId ? { ...data, color: existing.color } : c));
                }
                return [...prev, { ...data, color: generateRandomColor() }];
            });
        });

        return () => {
            socket.off('draw');
            socket.off('clear');
            socket.off('cursor-move');
        };

    }, [fabricCanvas]);

    // Update Brush Properties
    useEffect(() => {
        if (!fabricCanvas) return;
        const brush = fabricCanvas.freeDrawingBrush;
        if (brush) {
            brush.color = color;
            brush.width = brushSize;
        }
    }, [color, brushSize, fabricCanvas]);

    // Handle History Updates & Socket Emit
    useEffect(() => {
        if (!fabricCanvas) return;

        const handlePathCreated = (e: any) => {
            if (isRemoteDrawing.current) return;

            // Emit to socket
            if (socketRef.current && sessionId) {
                const path = e.path.toJSON();
                socketRef.current.emit('draw', {
                    sessionId,
                    drawData: {
                        path,
                        color,
                        width: brushSize
                    }
                });
            }

            saveHistory();
        };

        const saveHistory = () => {
            if (isNavigatingHistory.current || isRemoteDrawing.current) return;

            const json = JSON.stringify(fabricCanvas.toJSON());

            // If we are not at the end of history, slice it
            const newHistory = history.slice(0, historyStep + 1);
            newHistory.push(json);

            setHistory(newHistory);
            setHistoryStep(newHistory.length - 1);
        };

        // Cursor Movement
        const handleMouseMove = (opt: any) => {
            if (socketRef.current && sessionId) {
                const pointer = fabricCanvas.getPointer(opt.e);
                socketRef.current.emit('cursor-move', {
                    sessionId,
                    cursorData: {
                        x: pointer.x,
                        y: pointer.y,
                        username
                    }
                });
            }
        };

        fabricCanvas.on('path:created', handlePathCreated);
        fabricCanvas.on('object:modified', saveHistory);
        fabricCanvas.on('mouse:move', handleMouseMove);

        return () => {
            fabricCanvas.off('path:created', handlePathCreated);
            fabricCanvas.off('object:modified', saveHistory);
            fabricCanvas.off('mouse:move', handleMouseMove);
        };
    }, [fabricCanvas, history, historyStep, sessionId, color, brushSize, username]);

    const undo = useCallback(() => {
        if (historyStep > 0 && fabricCanvas) {
            isNavigatingHistory.current = true;
            const prevStep = historyStep - 1;
            const prevState = history[prevStep];

            fabricCanvas.loadFromJSON(JSON.parse(prevState)).then(() => {
                fabricCanvas.renderAll();
                setHistoryStep(prevStep);
                isNavigatingHistory.current = false;
            });
        }
    }, [fabricCanvas, history, historyStep]);

    const redo = useCallback(() => {
        if (historyStep < history.length - 1 && fabricCanvas) {
            isNavigatingHistory.current = true;
            const nextStep = historyStep + 1;
            const nextState = history[nextStep];

            fabricCanvas.loadFromJSON(JSON.parse(nextState)).then(() => {
                fabricCanvas.renderAll();
                setHistoryStep(nextStep);
                isNavigatingHistory.current = false;
            });
        }
    }, [fabricCanvas, history, historyStep]);

    const clear = useCallback(() => {
        if (fabricCanvas) {
            fabricCanvas.clear();
            fabricCanvas.backgroundColor = '#ffffff';

            if (socketRef.current && sessionId) {
                socketRef.current.emit('clear', sessionId);
            }

            const json = JSON.stringify(fabricCanvas.toJSON());
            const newHistory = history.slice(0, historyStep + 1);
            newHistory.push(json);
            setHistory(newHistory);
            setHistoryStep(newHistory.length - 1);
        }
    }, [fabricCanvas, history, historyStep, sessionId]);

    const saveAsImage = useCallback(() => {
        if (fabricCanvas) {
            const dataURL = fabricCanvas.toDataURL({
                format: 'png',
                quality: 1,
                multiplier: 2, // High res
            });
            const link = document.createElement('a');
            link.download = 'whiteboard.png';
            link.href = dataURL;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }, [fabricCanvas]);

    const saveAsPDF = useCallback(() => {
        if (fabricCanvas) {
            const imgData = fabricCanvas.toDataURL({
                format: 'png',
                quality: 1,
                multiplier: 1,
            });
            const pdf = new jsPDF({
                orientation: 'landscape',
            });
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save('whiteboard.pdf');
        }
    }, [fabricCanvas]);

    return {
        canvasRef,
        fabricCanvas,
        color,
        setColor,
        brushSize,
        setBrushSize,
        undo,
        redo,
        clear,
        saveAsImage,
        saveAsPDF,
        canUndo: historyStep > 0,
        canRedo: historyStep < history.length - 1,
        cursors,
        username
    };
};
