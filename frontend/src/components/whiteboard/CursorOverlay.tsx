import React from 'react';

interface CursorData {
    userId: string;
    username: string;
    x: number;
    y: number;
    color: string;
}

interface CursorOverlayProps {
    cursors: CursorData[];
}

const CursorOverlay: React.FC<CursorOverlayProps> = ({ cursors }) => {
    return (
        <div className="position-absolute top-0 start-0 w-100 h-100 pe-none" style={{ zIndex: 50 }}>
            {cursors.map((cursor) => (
                <div
                    key={cursor.userId}
                    className="position-absolute d-flex flex-column align-items-start"
                    style={{
                        left: cursor.x,
                        top: cursor.y,
                        transition: 'all 0.1s linear',
                        pointerEvents: 'none',
                    }}
                >
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill={cursor.color}
                        xmlns="http://www.w3.org/2000/svg"
                        style={{ filter: 'drop-shadow(0px 2px 2px rgba(0,0,0,0.3))' }}
                    >
                        <path d="M5.65376 12.3673H5.46026L5.31717 12.4976L0.500002 16.8829L0.500002 1.19179L23.6064 1.19179L5.65376 12.3673Z" />
                    </svg>
                    <span
                        className="badge rounded-pill text-white mt-1"
                        style={{ backgroundColor: cursor.color, fontSize: '0.75rem' }}
                    >
                        {cursor.username}
                    </span>
                </div>
            ))}
        </div>
    );
};

export default CursorOverlay;
