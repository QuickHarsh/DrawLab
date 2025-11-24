import React from 'react';
import { useParams } from 'react-router-dom';
import Whiteboard from '../components/whiteboard/Whiteboard';

const Board: React.FC = () => {
    const { sessionId } = useParams<{ sessionId: string }>();

    return (
        <div className="vh-100 d-flex flex-column">
            {/* We can hide the main navbar or keep it. For a whiteboard app, usually full screen is better. 
          But the requirement said "Navigation Bar (Logout + Home + Create Session)". 
          Let's assume the Navbar is in the Layout (AppRoutes). 
          We might want to hide it or make it minimal for the board. 
          For now, we'll just render the whiteboard full available height. 
      */}
            <div className="flex-grow-1 position-relative">
                <Whiteboard />
                <div className="position-absolute top-0 end-0 p-3 pe-none">
                    <span className="badge bg-secondary opacity-50">Session: {sessionId}</span>
                </div>
            </div>
        </div>
    );
};

export default Board;
