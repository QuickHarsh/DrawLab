import React from 'react';
import { useParams } from 'react-router-dom';
import Whiteboard from '../components/whiteboard/Whiteboard';
import ChatBox from '../components/chat/ChatBox';

const Board: React.FC = () => {
    const { sessionId } = useParams<{ sessionId: string }>();

    return (
        <div className="vh-100 d-flex flex-column">
            <div className="flex-grow-1 position-relative">
                <Whiteboard />
                <ChatBox />
                <div className="position-absolute top-0 end-0 p-3 pe-none" style={{ zIndex: 100 }}>
                    <span className="badge bg-secondary opacity-50">Session: {sessionId}</span>
                </div>
            </div>
        </div>
    );
};

export default Board;
