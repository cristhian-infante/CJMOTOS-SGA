import { useRef } from 'react';
import { Package, Truck, Scan, Camera } from 'lucide-react';

interface ScanProductoProps {
    scannedValue: string;
    setScannedValue: (value: string) => void;
    onBuscar: (e: React.FormEvent) => void;
    onAbrirCamara: () => void;
    stats: any;
    inputRef: React.RefObject<HTMLInputElement>;
}

export const ScanProducto = ({ 
    scannedValue, 
    setScannedValue, 
    onBuscar, 
    onAbrirCamara, 
    stats, 
    inputRef 
}: ScanProductoProps) => {
    return (
        <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="flex flex-col items-center text-center">
                    <div className="rounded-full bg-blue-100 p-3 dark:bg-blue-900/30">
                        <Scan className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h3 className="mt-3 font-semibold text-gray-900 dark:text-white">Escanear código</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        SKU, código de barras o VIN del vehículo
                    </p>
                    
                    <button
                        onClick={onAbrirCamara}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600"
                    >
                        <Camera className="h-5 w-5" />
                        Abrir Cámara
                    </button>

                    <div className="relative my-4 w-full">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-300 dark:border-gray-700" />
                        </div>
                        <div className="relative flex justify-center text-xs">
                            <span className="bg-white px-2 text-gray-500 dark:bg-gray-900 dark:text-gray-400">o</span>
                        </div>
                    </div>

                    <form onSubmit={onBuscar} className="w-full">
                        <div className="flex gap-2">
                            <input
                                ref={inputRef}
                                type="text"
                                value={scannedValue}
                                onChange={(e) => setScannedValue(e.target.value)}
                                placeholder="Ej: BAT-001 o 93HXR150L..."
                                className="flex-1 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
                            />
                            <button
                                type="submit"
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-600"
                            >
                                Buscar
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Tarjetas de resumen */}
            <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-orange-100 p-1.5 dark:bg-orange-900/30">
                            <Package className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Productos</span>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                        {stats?.total_productos_pendientes ?? 0}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">pendientes</p>
                </div>
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-blue-100 p-1.5 dark:bg-blue-900/30">
                            <Truck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Vehículos</span>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                        {stats?.total_vehiculos_pendientes ?? 0}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">pendientes</p>
                </div>
            </div>
        </div>
    );
};