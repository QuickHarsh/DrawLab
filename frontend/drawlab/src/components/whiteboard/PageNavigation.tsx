import React from 'react';
import { Button, ButtonGroup } from 'react-bootstrap';

interface PageNavigationProps {
    currentPage: number;
    totalPages: number;
    nextPage: () => void;
    prevPage: () => void;
    addPage: () => void;
    deletePage: () => void;
}

const PageNavigation: React.FC<PageNavigationProps> = ({
    currentPage,
    totalPages,
    nextPage,
    prevPage,
    addPage,
    deletePage,
}) => {
    return (
        <div
            className="position-fixed bottom-0 start-50 translate-middle-x mb-4 p-3 bg-white rounded shadow glass d-flex align-items-center gap-3"
            style={{ zIndex: 100 }}
        >
            {/* Previous Page Button */}
            <Button
                variant="light"
                size="sm"
                onClick={prevPage}
                disabled={currentPage === 1}
                title="Previous Page"
            >
                <i className="bi bi-chevron-left"></i>
            </Button>

            {/* Page Indicator */}
            <div className="d-flex align-items-center gap-2">
                <span className="fw-bold text-dark" style={{ minWidth: '100px', textAlign: 'center' }}>
                    Page {currentPage} of {totalPages}
                </span>
            </div>

            {/* Next Page Button */}
            <Button
                variant="light"
                size="sm"
                onClick={nextPage}
                title={currentPage < totalPages ? "Next Page" : "Add New Page"}
            >
                <i className={`bi ${currentPage < totalPages ? 'bi-chevron-right' : 'bi-plus-lg'}`}></i>
            </Button>

            <div className="border-start ps-3 ms-2 d-flex gap-2">
                {/* Add Page Button */}
                <Button
                    variant="success"
                    size="sm"
                    onClick={addPage}
                    title="Add New Page"
                >
                    <i className="bi bi-file-plus"></i>
                </Button>

                {/* Delete Page Button */}
                <Button
                    variant="danger"
                    size="sm"
                    onClick={deletePage}
                    disabled={totalPages === 1}
                    title="Delete Current Page"
                >
                    <i className="bi bi-trash"></i>
                </Button>
            </div>
        </div>
    );
};

export default PageNavigation;
