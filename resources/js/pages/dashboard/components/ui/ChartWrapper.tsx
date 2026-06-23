import { ReactNode } from 'react';
import { useChartReady } from '@/pages/dashboard/hooks/useChartReady';

interface ChartWrapperProps {
    children: ReactNode;
    height?: number;
    loadingText?: string;
}

export default function ChartWrapper({
    children,
    height = 400,
    loadingText = 'Cargando gráfico...'
}: ChartWrapperProps) {
    const isReady = useChartReady(50);

    if (!isReady) {
        return (
            <div
                className="flex items-center justify-center bg-muted/20 rounded-lg"
                style={{ height: `${height}px`, minHeight: `${height}px` }}
            >
                <div className="text-center">
                    <div className="animate-pulse text-4xl mb-2">📊</div>
                    <p className="text-muted-foreground text-sm">{loadingText}</p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ width: '100%', height: `${height}px` }}>
            {children}
        </div>
    );
}