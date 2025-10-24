'use client';

import { useEffect } from 'react';

export interface Scrolling {
    scrollContainerRef: React.RefObject<HTMLElement | null>;
    fetchNext?: boolean;
    setFetchNext?: (value: boolean) => void;
}

export default function useInfinityScrolling({
    scrollContainerRef,
    fetchNext,
    setFetchNext,
}: Scrolling) {
    useEffect(() => {
        const handleScroll = () => {
            if (!scrollContainerRef.current) return;

            const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;

            if (scrollTop + clientHeight >= scrollHeight - 10) {
                if (!fetchNext && setFetchNext) {
                    setFetchNext(true);
                }
            }
        };

        const container = scrollContainerRef.current;
        if (!container) return;

        container.addEventListener('scroll', handleScroll);
        return () => container.removeEventListener('scroll', handleScroll);
    }, [fetchNext, scrollContainerRef, setFetchNext]);

    return null;
}
