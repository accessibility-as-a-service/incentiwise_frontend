import styles from './Pagination.module.scss';
import { Button } from '@contentful/f36-components';
import React, { useCallback } from 'react';
import { Ellipsis } from 'lucide-react';

interface PaginationProps {
    totalPages: number;
    currentPage: number;
    onPageChange?: (page: number) => void;
    pageNo: number | null;
    setPageNo: (pageNo: number | null) => void;
}

const Pagination: React.FC<PaginationProps> = ({
    totalPages,
    currentPage,
    onPageChange,
    setPageNo,
}) => {
    const handleSetPageNumber = useCallback(
        (pageNumber: number) => {
            setPageNo(pageNumber);
        },
        [setPageNo],
    );

    return (
        <div className={styles.root}>
            <div className={styles.rootNext}>
                <Button onClick={() => setPageNo((currentPage -= 1))}>Previous</Button>
            </div>
            {currentPage > 1 && (
                <div className={styles.rootPages}>
                    <Button
                        onClick={() => setPageNo(1)}
                        variant={1 === currentPage ? 'primary' : 'secondary'}
                    >
                        1
                    </Button>
                </div>
            )}
            {currentPage - 1 > 1 && (
                <div className={styles.rootDots}>
                    <Ellipsis size={20} />
                </div>
            )}
            <div className={styles.rootPages}>
                {[...Array(totalPages - currentPage > 4 ? 4 : totalPages - currentPage)].map(
                    (_, index) => (
                        <Button
                            onClick={() => handleSetPageNumber(index + currentPage)}
                            variant={index + currentPage === currentPage ? 'primary' : 'secondary'}
                            key={index + currentPage}
                            value={index + currentPage}
                        >
                            {index + currentPage}
                        </Button>
                    ),
                )}
            </div>
            {totalPages - currentPage > 4 && (
                <div className={styles.rootDots}>
                    <Ellipsis size={20} />
                </div>
            )}
            <div className={styles.rootPages}>
                <Button
                    onClick={() => setPageNo(totalPages)}
                    variant={totalPages === currentPage ? 'primary' : 'secondary'}
                >
                    {totalPages}
                </Button>
            </div>
            <div className={styles.rootPrv}>
                <Button onClick={() => setPageNo((currentPage += 1))}>Next</Button>
            </div>
        </div>
    );
};
export default Pagination;
