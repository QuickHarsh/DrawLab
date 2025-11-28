import { useEffect, useRef, useState, useCallback } from 'react';
import * as fabric from 'fabric';
import jsPDF from 'jspdf';
import { io, Socket } from 'socket.io-client';
import { useParams } from 'react-router-dom';
import { whiteboardService } from '../services/api';

export type ToolType = 'pencil' | 'highlighter' | 'eraser' | 'rectangle' | 'circle' | 'triangle' | 'line' | 'sticky-note' | 'fill';

interface UseWhiteboardReturn {
    canvasRef: React.RefObject<HTMLCanvasElement | null>;
    fabricCanvas: fabric.Canvas | null;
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
    cursors: CursorData[];
    username: string;
    currentPage: number;
    totalPages: number;
    nextPage: () => void;
    prevPage: () => void;
    goToPage: (pageNum: number) => void;
    addPage: () => void;
    deletePage: () => void;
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
    const [toolType, setToolTypeState] = useState<ToolType>(() => (localStorage.getItem('drawlab_toolType') as ToolType) || 'pencil');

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

    // Shape drawing state
    const isDrawingShape = useRef<boolean>(false);
    const shapeStartPoint = useRef<{ x: number; y: number } | null>(null);
    const currentShape = useRef<fabric.Object | null>(null);

    // Multi-page state
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const pageStates = useRef<Map<number, string>>(new Map());
    const pageHistories = useRef<Map<number, { history: string[]; step: number }>>(new Map());
    const isChangingPage = useRef<boolean>(false);

    // Persist preferences
    const setColor = (newColor: string) => {
        setColorState(newColor);
        localStorage.setItem('drawlab_color', newColor);
    };

    const setBrushSize = (newSize: number) => {
        setBrushSizeState(newSize);
        localStorage.setItem('drawlab_brushSize', newSize.toString());
    };

    const setToolType = (newTool: ToolType) => {
        setToolTypeState(newTool);
        localStorage.setItem('drawlab_toolType', newTool);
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
    }, [color, brushSize]);

    // Load Whiteboard Data
    useEffect(() => {
        if (!sessionId || !fabricCanvas) return;

        const loadData = async () => {
            try {
                const response = await whiteboardService.getOne(sessionId);
                const { data } = response.data;

                if (data && Object.keys(data).length > 0) {
                    // Load data into canvas
                    // Note: This is a simplified load. For multi-page, we might need to load pageStates.
                    // Assuming 'data' contains the current page canvas JSON for now, or we structure it to hold all pages.
                    // For this implementation, let's assume 'data' is the canvas JSON.

                    // If we want to support multi-page persistence, we should store the whole pageStates map in the DB.
                    // Let's check if data has 'pageStates' structure
                    if (data.pageStates) {
                        // Restore multi-page state
                        const savedPageStates = new Map(JSON.parse(data.pageStates)) as Map<number, string>;
                        pageStates.current = savedPageStates;

                        setTotalPages(data.totalPages || 1);
                        setCurrentPage(data.currentPage || 1);

                        const currentPageState = savedPageStates.get(data.currentPage || 1);
                        if (currentPageState) {
                            fabricCanvas.loadFromJSON(JSON.parse(currentPageState)).then(() => {
                                fabricCanvas.renderAll();
                                // Initialize history for this page
                                setHistory([currentPageState]);
                                setHistoryStep(0);
                            });
                        }
                    } else {
                        // Legacy or single page load
                        fabricCanvas.loadFromJSON(data).then(() => {
                            fabricCanvas.renderAll();
                            setHistory([JSON.stringify(data)]);
                            setHistoryStep(0);
                        });
                    }
                }
            } catch (error) {
                console.error('Error loading whiteboard data:', error);
            }
        };

        loadData();
    }, [sessionId, fabricCanvas]);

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



    // Update Brush Properties and Tool Mode
    useEffect(() => {
        if (!fabricCanvas) return;

        // Determine if we're in drawing mode or shape/object mode
        const isDrawingTool = ['pencil', 'highlighter', 'eraser'].includes(toolType);
        fabricCanvas.isDrawingMode = isDrawingTool;

        if (isDrawingTool) {
            // Configure brush based on tool type
            if (toolType === 'eraser') {
                // Use white brush as eraser (painting over with background color)
                const eraser = new fabric.PencilBrush(fabricCanvas);
                eraser.width = brushSize * 2; // Make eraser bigger
                eraser.color = '#ffffff'; // White color to erase
                fabricCanvas.freeDrawingBrush = eraser;
            } else {
                const brush = new fabric.PencilBrush(fabricCanvas);
                brush.width = brushSize;

                if (toolType === 'highlighter') {
                    // Semi-transparent for highlighter
                    const rgba = hexToRgba(color, 0.3);
                    brush.color = rgba;
                } else {
                    brush.color = color;
                }

                fabricCanvas.freeDrawingBrush = brush;
            }
        } else {
            // For shapes and sticky notes, enable selection mode
            fabricCanvas.selection = true;
        }
    }, [color, brushSize, toolType, fabricCanvas]);

    // Helper function to convert hex to rgba
    const hexToRgba = (hex: string, alpha: number): string => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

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

    // Shape and Sticky Note Drawing
    useEffect(() => {
        if (!fabricCanvas) return;
        if (['pencil', 'highlighter', 'eraser'].includes(toolType)) return;

        const handleMouseDown = (opt: any) => {
            // Check if clicking on an existing object
            const target = fabricCanvas.findTarget(opt.e);
            if (target) {
                // If clicking on an existing object, let Fabric handle it (for moving/editing)
                return;
            }

            const pointer = fabricCanvas.getPointer(opt.e);
            shapeStartPoint.current = { x: pointer.x, y: pointer.y };
            isDrawingShape.current = true;

            if (toolType === 'fill') {
                fabricCanvas.backgroundColor = color;
                fabricCanvas.renderAll();

                if (socketRef.current && sessionId) {
                    socketRef.current.emit('background-change', {
                        sessionId,
                        color
                    });
                }
                saveHistory();
                return;
            }

            if (toolType === 'sticky-note') {
                // Create sticky note immediately
                const stickyNote = new fabric.IText('Double-click to edit', {
                    left: pointer.x,
                    top: pointer.y,
                    fontSize: 16,
                    fill: '#000000',
                    backgroundColor: '#fef68a',
                    padding: 10,
                    shadow: new fabric.Shadow({
                        color: 'rgba(0,0,0,0.3)',
                        blur: 10,
                        offsetX: 3,
                        offsetY: 3,
                    }),
                    editable: true,
                    selectable: true,
                });

                fabricCanvas.add(stickyNote);
                fabricCanvas.setActiveObject(stickyNote);
                fabricCanvas.renderAll();

                // Emit to socket
                if (socketRef.current && sessionId) {
                    socketRef.current.emit('add-object', {
                        sessionId,
                        objectData: stickyNote.toJSON()
                    });
                }

                saveHistory();
                isDrawingShape.current = false;
                return;
            }

            // Create initial shape
            let shape: fabric.Object | null = null;

            switch (toolType) {
                case 'rectangle':
                    shape = new fabric.Rect({
                        left: pointer.x,
                        top: pointer.y,
                        width: 0,
                        height: 0,
                        fill: 'transparent',
                        stroke: color,
                        strokeWidth: brushSize,
                        selectable: true,
                    });
                    break;
                case 'circle':
                    shape = new fabric.Circle({
                        left: pointer.x,
                        top: pointer.y,
                        radius: 0,
                        fill: 'transparent',
                        stroke: color,
                        strokeWidth: brushSize,
                        selectable: true,
                    });
                    break;
                case 'triangle':
                    shape = new fabric.Triangle({
                        left: pointer.x,
                        top: pointer.y,
                        width: 0,
                        height: 0,
                        fill: 'transparent',
                        stroke: color,
                        strokeWidth: brushSize,
                        selectable: true,
                    });
                    break;
                case 'line':
                    shape = new fabric.Line([pointer.x, pointer.y, pointer.x, pointer.y], {
                        stroke: color,
                        strokeWidth: brushSize,
                        selectable: true,
                    });
                    break;
            }

            if (shape) {
                fabricCanvas.add(shape);
                currentShape.current = shape;
                fabricCanvas.renderAll();
            }
        };

        const handleMouseMove = (opt: any) => {
            if (!isDrawingShape.current || !shapeStartPoint.current || !currentShape.current) return;

            const pointer = fabricCanvas.getPointer(opt.e);
            const startX = shapeStartPoint.current.x;
            const startY = shapeStartPoint.current.y;

            switch (toolType) {
                case 'rectangle':
                    const rect = currentShape.current as fabric.Rect;
                    rect.set({
                        width: Math.abs(pointer.x - startX),
                        height: Math.abs(pointer.y - startY),
                        left: Math.min(startX, pointer.x),
                        top: Math.min(startY, pointer.y),
                    });
                    break;
                case 'circle':
                    const circle = currentShape.current as fabric.Circle;
                    const radius = Math.sqrt(Math.pow(pointer.x - startX, 2) + Math.pow(pointer.y - startY, 2)) / 2;
                    circle.set({
                        radius: radius,
                        left: startX - radius,
                        top: startY - radius,
                    });
                    break;
                case 'triangle':
                    const triangle = currentShape.current as fabric.Triangle;
                    triangle.set({
                        width: Math.abs(pointer.x - startX),
                        height: Math.abs(pointer.y - startY),
                        left: Math.min(startX, pointer.x),
                        top: Math.min(startY, pointer.y),
                    });
                    break;
                case 'line':
                    const line = currentShape.current as fabric.Line;
                    line.set({ x2: pointer.x, y2: pointer.y });
                    break;
            }

            fabricCanvas.renderAll();
        };

        const handleMouseUp = () => {
            if (!isDrawingShape.current || !currentShape.current) return;

            isDrawingShape.current = false;

            // Emit to socket
            if (socketRef.current && sessionId) {
                socketRef.current.emit('add-object', {
                    sessionId,
                    objectData: currentShape.current.toJSON()
                });
            }

            saveHistory();
            currentShape.current = null;
            shapeStartPoint.current = null;
        };

        const saveHistory = () => {
            if (isNavigatingHistory.current || isRemoteDrawing.current) return;

            const json = JSON.stringify(fabricCanvas.toJSON());
            const newHistory = history.slice(0, historyStep + 1);
            newHistory.push(json);

            setHistory(newHistory);
            setHistoryStep(newHistory.length - 1);
        };

        fabricCanvas.on('mouse:down', handleMouseDown);
        fabricCanvas.on('mouse:move', handleMouseMove);
        fabricCanvas.on('mouse:up', handleMouseUp);

        return () => {
            fabricCanvas.off('mouse:down', handleMouseDown);
            fabricCanvas.off('mouse:move', handleMouseMove);
            fabricCanvas.off('mouse:up', handleMouseUp);
        };
    }, [fabricCanvas, toolType, color, brushSize, history, historyStep, sessionId]);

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

    // Page Navigation Functions
    const saveCurrentPageState = useCallback(() => {
        if (!fabricCanvas || isChangingPage.current) return;
        const json = JSON.stringify(fabricCanvas.toJSON());
        pageStates.current.set(currentPage, json);
        pageHistories.current.set(currentPage, { history: [...history], step: historyStep });
    }, [fabricCanvas, currentPage, history, historyStep]);

    const loadPageState = useCallback((pageNum: number) => {
        if (!fabricCanvas) return;

        isChangingPage.current = true;
        const pageState = pageStates.current.get(pageNum);

        if (pageState) {
            fabricCanvas.loadFromJSON(JSON.parse(pageState)).then(() => {
                fabricCanvas.renderAll();

                // Restore page-specific history
                const pageHistory = pageHistories.current.get(pageNum);
                if (pageHistory) {
                    setHistory(pageHistory.history);
                    setHistoryStep(pageHistory.step);
                } else {
                    setHistory([pageState]);
                    setHistoryStep(0);
                }

                isChangingPage.current = false;
            });
        } else {
            // New blank page
            fabricCanvas.clear();
            fabricCanvas.backgroundColor = '#ffffff';
            fabricCanvas.renderAll();
            const json = JSON.stringify(fabricCanvas.toJSON());
            setHistory([json]);
            setHistoryStep(0);
            isChangingPage.current = false;
        }
    }, [fabricCanvas]);

    const goToPage = useCallback((pageNum: number) => {
        if (pageNum < 1 || pageNum > totalPages || pageNum === currentPage) return;

        saveCurrentPageState();
        setCurrentPage(pageNum);
        loadPageState(pageNum);

        // Emit to socket
        if (socketRef.current && sessionId) {
            socketRef.current.emit('page-change', { sessionId, pageNum });
        }
    }, [currentPage, totalPages, saveCurrentPageState, loadPageState, sessionId]);

    const addPage = useCallback(() => {
        saveCurrentPageState();
        const newPageNum = totalPages + 1;
        setTotalPages(newPageNum);
        setCurrentPage(newPageNum);
        loadPageState(newPageNum);

        // Emit to socket
        if (socketRef.current && sessionId) {
            socketRef.current.emit('page-created', { sessionId, totalPages: newPageNum });
        }
    }, [totalPages, saveCurrentPageState, loadPageState, sessionId, setCurrentPage, setTotalPages]);

    const prevPage = useCallback(() => {
        if (currentPage > 1) {
            goToPage(currentPage - 1);
        }
    }, [currentPage, goToPage]);

    const nextPage = useCallback(() => {
        if (currentPage < totalPages) {
            goToPage(currentPage + 1);
        } else {
            // Create new page
            addPage();
        }
    }, [currentPage, totalPages, goToPage, addPage]);

    const deletePage = useCallback(() => {
        if (totalPages === 1) return; // Can't delete the only page

        // Remove current page state
        pageStates.current.delete(currentPage);
        pageHistories.current.delete(currentPage);

        // Renumber pages after deleted page
        const newPageStates = new Map<number, string>();
        const newPageHistories = new Map<number, { history: string[]; step: number }>();

        for (let i = 1; i <= totalPages; i++) {
            if (i < currentPage) {
                const state = pageStates.current.get(i);
                const hist = pageHistories.current.get(i);
                if (state) newPageStates.set(i, state);
                if (hist) newPageHistories.set(i, hist);
            } else if (i > currentPage) {
                const state = pageStates.current.get(i);
                const hist = pageHistories.current.get(i);
                if (state) newPageStates.set(i - 1, state);
                if (hist) newPageHistories.set(i - 1, hist);
            }
        }

        pageStates.current = newPageStates;
        pageHistories.current = newPageHistories;

        const newTotalPages = totalPages - 1;
        setTotalPages(newTotalPages);

        // Navigate to previous page or stay on same number if possible
        const targetPage = currentPage > newTotalPages ? newTotalPages : currentPage;
        setCurrentPage(targetPage);
        loadPageState(targetPage);

        // Emit to socket
        if (socketRef.current && sessionId) {
            socketRef.current.emit('page-deleted', { sessionId, deletedPage: currentPage, totalPages: newTotalPages });
        }
    }, [currentPage, totalPages, loadPageState, sessionId]);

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

        socket.on('background-change', (data: { color: string }) => {
            isRemoteDrawing.current = true;
            fabricCanvas.backgroundColor = data.color;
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

        // Handle receiving shapes and sticky notes from other users
        socket.on('add-object', (objectData: any) => {
            isRemoteDrawing.current = true;
            fabric.util.enlivenObjects([objectData], {
                reviver: (o: any) => o,
            }).then((objects: any[]) => {
                objects.forEach((obj) => {
                    fabricCanvas.add(obj);
                });
                fabricCanvas.renderAll();
                isRemoteDrawing.current = false;
            });
        });

        // Handle page navigation from other users
        socket.on('page-change', (data: { pageNum: number }) => {
            if (data.pageNum !== currentPage) {
                saveCurrentPageState();
                setCurrentPage(data.pageNum);
                loadPageState(data.pageNum);
            }
        });

        socket.on('page-created', (data: { totalPages: number }) => {
            setTotalPages(data.totalPages);
        });

        socket.on('page-deleted', (data: { deletedPage: number; totalPages: number }) => {
            // Handle page deletion from other user
            pageStates.current.delete(data.deletedPage);
            pageHistories.current.delete(data.deletedPage);

            // Renumber pages
            const newPageStates = new Map<number, string>();
            const newPageHistories = new Map<number, { history: string[]; step: number }>();

            for (let i = 1; i <= totalPages; i++) {
                if (i < data.deletedPage) {
                    const state = pageStates.current.get(i);
                    const hist = pageHistories.current.get(i);
                    if (state) newPageStates.set(i, state);
                    if (hist) newPageHistories.set(i, hist);
                } else if (i > data.deletedPage) {
                    const state = pageStates.current.get(i);
                    const hist = pageHistories.current.get(i);
                    if (state) newPageStates.set(i - 1, state);
                    if (hist) newPageHistories.set(i - 1, hist);
                }
            }

            pageStates.current = newPageStates;
            pageHistories.current = newPageHistories;
            setTotalPages(data.totalPages);

            // Adjust current page if necessary
            if (currentPage > data.totalPages) {
                setCurrentPage(data.totalPages);
                loadPageState(data.totalPages);
            } else if (currentPage >= data.deletedPage) {
                loadPageState(currentPage);
            }
        });

        return () => {
            socket.off('draw');
            socket.off('clear');
            socket.off('cursor-move');
            socket.off('add-object');
            socket.off('page-change');
            socket.off('page-created');
            socket.off('page-deleted');
        };

    }, [fabricCanvas, currentPage, totalPages, loadPageState, saveCurrentPageState]);

    // Auto-save
    useEffect(() => {
        if (!sessionId || !fabricCanvas) return;

        const saveTimeout = setTimeout(async () => {
            try {
                // Prepare data to save
                // We want to save all pages
                saveCurrentPageState(); // Ensure current page is up to date in map

                const serializedPageStates = JSON.stringify(Array.from(pageStates.current.entries()));

                const dataToSave = {
                    pageStates: serializedPageStates,
                    totalPages,
                    currentPage
                };

                await whiteboardService.save(sessionId, dataToSave);
            } catch (error) {
                console.error('Error saving whiteboard:', error);
            }
        }, 2000); // Auto-save every 2 seconds of inactivity

        return () => clearTimeout(saveTimeout);
    }, [history, historyStep, sessionId, fabricCanvas, currentPage, totalPages, saveCurrentPageState]);

    return {
        canvasRef,
        fabricCanvas,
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
        canUndo: historyStep > 0,
        canRedo: historyStep < history.length - 1,
        cursors,
        username,
        currentPage,
        totalPages,
        nextPage,
        prevPage,
        goToPage,
        addPage,
        deletePage
    };
};
