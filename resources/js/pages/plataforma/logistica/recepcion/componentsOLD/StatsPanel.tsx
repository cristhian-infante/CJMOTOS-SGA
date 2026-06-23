// components/StatsPanel.tsx
interface StatsPanelProps {
    productosPendientes: number;
    vehiculosPendientes: number;
    totalPendiente: number;
}

export const StatsPanel = ({ productosPendientes, vehiculosPendientes, totalPendiente }: StatsPanelProps) => (
    <div className="w-full max-w-md rounded-lg bg-white p-3 shadow-sm dark:bg-zinc-900">
        <div className="flex justify-between text-sm">
            <span>📦 Productos:</span>
            <span className="font-bold text-orange-600">{productosPendientes}</span>
        </div>
        <div className="flex justify-between text-sm">
            <span>🚗 Vehículos:</span>
            <span className="font-bold text-blue-600">{vehiculosPendientes}</span>
        </div>
        <div className="flex justify-between text-sm border-t pt-1 mt-1">
            <span>Total unidades:</span>
            <span className="font-bold">{totalPendiente}</span>
        </div>
    </div>
);