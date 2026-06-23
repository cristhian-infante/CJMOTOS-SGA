import { useState, useEffect } from 'react';

export function useChartReady(delay: number = 100) {
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        // Usar requestAnimationFrame para asegurar que el DOM está listo
        const frame = requestAnimationFrame(() => {
            setTimeout(() => setIsReady(true), delay);
        });

        return () => {
            cancelAnimationFrame(frame);
        };
    }, [delay]);

    return isReady;
}