import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './PrivateRoute';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Board from '../pages/Board'; // Import Board
import AppNavbar from '../components/layout/Navbar';

const AppRoutes: React.FC = () => {
    return (
        <>
            <AppNavbar />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route element={<PrivateRoute />}>
                    <Route path="/home" element={<Home />} />
                    <Route path="/board/:sessionId" element={<Board />} /> {/* Use Board Component */}
                </Route>
                <Route path="/" element={<Navigate to="/home" replace />} />
            </Routes>
        </>
    );
};

export default AppRoutes;
