import React from 'react';
import { Outlet } from 'react-router-dom';
import AppNavbar from './Navbar';

const MainLayout: React.FC = () => {
    return (
        <div className="d-flex flex-column vh-100 overflow-hidden">
            <AppNavbar />
            <div className="flex-grow-1 position-relative overflow-hidden">
                <Outlet />
            </div>
        </div>
    );
};

export default MainLayout;
