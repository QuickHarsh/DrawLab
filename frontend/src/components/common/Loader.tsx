import React from 'react';
import { Spinner } from 'react-bootstrap';

const Loader: React.FC = () => {
    return (
        <div className="d-flex flex-column justify-content-center align-items-center vh-100 bg-light">
            <Spinner animation="border" variant="primary" style={{ width: '3rem', height: '3rem' }} />
            <h5 className="mt-3 text-muted fw-light fade-in">Loading DrawLab...</h5>
        </div>
    );
};

export default Loader;
