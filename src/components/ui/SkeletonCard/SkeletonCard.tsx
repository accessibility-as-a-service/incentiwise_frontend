import React from 'react';
import { Skeleton } from '@contentful/f36-components';

interface SkeletonCardProps {
    minHeight?: string;
    maxHeight?: string;
    width?: string;
}

const SkeletonCard: React.FC<SkeletonCardProps> = ({ width, minHeight, maxHeight }) => {
    return (
        <Skeleton.Container
            style={{
                minHeight: minHeight ?? '184px',
                ...(maxHeight ? { maxHeight } : {}),
                ...(width ? { width } : {}),
            }}
            speed={1.5}
        >
            <Skeleton.Image width={'100%'} height={'100%'} />
        </Skeleton.Container>
    );
};

export default SkeletonCard;
