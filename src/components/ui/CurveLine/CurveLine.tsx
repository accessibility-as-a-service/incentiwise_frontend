import React from 'react';

interface CurveLineProps {
    color?: string;
    className?: string;
}

const CurveLine: React.FC<CurveLineProps> = ({ color, className }) => {
    return (
        <svg
            style={{ width: 'fit-content' }}
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            width="100%"
            height="100%"
            viewBox="0 0 713 324"
            fill="none"
        >
            <path
                d="M-41 243.783C135 243.783 199 51.1166 209 -45.2167C219 -141.55 370.097 -180.071 485 -159.717C593.276 -140.536 677.783 -84.6126 699 23.2833C733.148 196.938 285.314 -39.3769 260 135.783C235.03 308.563 490.05 471.803 636.5 376.783"
                stroke={color ?? '#E8F5FF'}
                strokeWidth="24"
            />
        </svg>
    );
};

export default CurveLine;

export const CreateRewardCurveLine: React.FC<CurveLineProps> = ({ color, className }) => {
    return (
        <svg
            className={className}
            xmlns="http://www.w3.org/2000/svg"
            width="604"
            height="200"
            viewBox="0 0 604 200"
            fill="none"
        >
            <path
                d="M-133 225.783C43 225.783 107 33.1166 117 -63.2167C127 -159.55 278.097 -198.071 393 -177.717C501.276 -158.536 585.783 -102.613 607 5.28331C641.148 178.938 193.314 -57.3769 168 117.783C143.03 290.563 398.05 453.803 544.5 358.783"
                stroke={color ?? '#F7F2FF'}
                strokeWidth="21"
            />
        </svg>
    );
};
