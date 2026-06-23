import { Package } from 'lucide-react';

interface HeaderStatsProps {
    compra: any;
    stats: any;
    lpnsDisponibles: any[];
    onAbrirPistoleo: () => void;
    mostrarPistoleo: boolean;
}

export const HeaderStats = ({ compra, stats, lpnsDisponibles, onAbrirPistoleo, mostrarPistoleo }: HeaderStatsProps) => {
    return (
        <>
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Recepción: {compra.numero_orden}
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {compra.proveedor?.razon_social} → {compra.sucursal_destino?.nombre}
                    </p>
                </div>
                <div className="flex gap-2">
                    {mostrarPistoleo && (
                        <button
                            onClick={onAbrirPistoleo}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            <Package className="h-4 w-4" />
                            Pistolear
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Progreso */}
                <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Progreso</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.porcentaje ?? 0}%</p>
                    <div className="mt-2 h-2 rounded-full bg-gray-200 dark:bg-gray-700">
                        <div className="h-2 rounded-full bg-blue-600" style={{ width: `${stats.porcentaje ?? 0}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                        {stats.total_asignado ?? 0} de {stats.total_esperado ?? 0} unidades
                    </p>
                </div>

                {/* Pendientes */}
                <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Pendientes</p>
                    <div className="flex items-baseline gap-2">
                        <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                            {stats.total_pendientes ?? 0}
                        </p>
                        <span className="text-sm text-gray-500">unidades</span>
                    </div>
                    <div className="mt-2 flex gap-3 text-xs">
                        {stats.total_productos_pendientes > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                                📦 {stats.total_productos_pendientes} productos
                            </span>
                        )}
                        {stats.total_vehiculos_pendientes > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                🚗 {stats.total_vehiculos_pendientes} vehículos
                            </span>
                        )}
                    </div>
                </div>

                {/* LPNs Disponibles */}
                <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                    <p className="text-sm text-gray-500 dark:text-gray-400">LPNs Disponibles</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{lpnsDisponibles?.length ?? 0}</p>
                    <p className="mt-1 text-xs text-gray-500">
                        CTN: {lpnsDisponibles?.filter((l: any) => l.tipo_lpn === 'CTN').length || 0} | 
                        LPN: {lpnsDisponibles?.filter((l: any) => l.tipo_lpn === 'LPN').length || 0}
                    </p>
                </div>

                {/* Total Esperado */}
                <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
                    <p className="text-sm text-gray-500 dark:text-gray-400">Total Esperado</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total_esperado ?? 0}</p>
                    <p className="mt-1 text-xs text-gray-500">productos + vehículos</p>
                </div>
            </div>
        </>
    );
};