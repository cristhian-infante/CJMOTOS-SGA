import { Package, Truck, X, Plus, Minus, CheckCircle, Camera } from 'lucide-react';

interface SelectLpnStepProps {
    scannedItem: any;
    cantidad: number;
    setCantidad: (value: number) => void;
    selectedLpn: any;
    setSelectedLpn: (lpn: any) => void;
    lpnsFiltrados: any[];
    error: string;
    onAbrirScannerLpn: () => void;
    onCancelar: () => void;
    onContinuar: () => void;
    onCambiarProducto: () => void;
}

export const SelectLpnStep = ({
    scannedItem,
    cantidad,
    setCantidad,
    selectedLpn,
    setSelectedLpn,
    lpnsFiltrados,
    error,
    onAbrirScannerLpn,
    onCancelar,
    onContinuar,
    onCambiarProducto,
}: SelectLpnStepProps) => {
    return (
        <div className="space-y-4">
            {/* Producto seleccionado */}
            <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 shadow-sm dark:border-blue-800 dark:bg-blue-950/30">
                <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/50">
                        {scannedItem.tipo === 'producto' ? (
                            <Package className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        ) : (
                            <Truck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        )}
                    </div>
                    <div className="flex-1">
                        <p className="text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">Producto seleccionado</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                            {scannedItem.nombre}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            {scannedItem.tipo === 'producto' 
                                ? `SKU: ${scannedItem.codigo_sku} | Pendiente: ${scannedItem.cantidad_pendiente}`
                                : `VIN: ${scannedItem.nro_serie_chasis}`
                            }
                        </p>
                    </div>
                    <button onClick={onCambiarProducto} className="rounded-md p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-500 dark:hover:bg-gray-800">
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Cantidad para productos */}
            {scannedItem.tipo === 'producto' && (
                <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Cantidad a empaquetar
                    </label>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
                            disabled={cantidad <= 1}
                        >
                            <Minus className="h-4 w-4" />
                        </button>
                        <input
                            type="number"
                            value={cantidad}
                            onChange={(e) => setCantidad(Math.min(parseInt(e.target.value) || 1, scannedItem.cantidad_pendiente))}
                            className="w-16 rounded-lg border border-gray-200 bg-white px-2 py-2 text-center text-lg font-medium text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            min="1"
                            max={scannedItem.cantidad_pendiente}
                        />
                        <button
                            onClick={() => setCantidad(Math.min(scannedItem.cantidad_pendiente, cantidad + 1))}
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
                            disabled={cantidad >= scannedItem.cantidad_pendiente}
                        >
                            <Plus className="h-4 w-4" />
                        </button>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            de {scannedItem.cantidad_pendiente}
                        </span>
                    </div>
                </div>
            )}

            {/* Selección de LPN */}
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Seleccionar LPN / CTN
                </label>
                
                <button
                    onClick={onAbrirScannerLpn}
                    className="mb-3 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                    <Camera className="h-4 w-4" />
                    Escanear LPN/CTN
                </button>

                <div className="relative my-3">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-300 dark:border-gray-700" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                        <span className="bg-white px-2 text-gray-500 dark:bg-gray-900 dark:text-gray-400">o seleccionar manualmente</span>
                    </div>
                </div>

                <div className="max-h-60 space-y-2 overflow-y-auto">
                    {lpnsFiltrados.map((lpn: any) => (
                        <button
                            key={lpn.id}
                            onClick={() => setSelectedLpn(lpn)}
                            className={`w-full rounded-lg border p-3 text-left transition-all ${
                                selectedLpn?.id === lpn.id
                                    ? 'border-blue-500 bg-blue-50 dark:border-blue-500 dark:bg-blue-950/30'
                                    : 'border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">
                                        {lpn.codigo_lpn}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {lpn.tipo_lpn} | {lpn.estado}
                                        {lpn.cantidad_productos > 0 && ` • ${lpn.cantidad_productos} productos`}
                                    </p>
                                </div>
                                {selectedLpn?.id === lpn.id && (
                                    <CheckCircle className="h-4 w-4 text-blue-500" />
                                )}
                            </div>
                        </button>
                    ))}
                    {lpnsFiltrados.length === 0 && (
                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-400">
                            No hay LPN/CTN disponibles
                        </div>
                    )}
                </div>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-400">
                    <div className="flex items-center gap-2">
                        <div className="h-4 w-4 rounded-full bg-red-500" />
                        {error}
                    </div>
                </div>
            )}

            <div className="flex gap-3">
                <button
                    onClick={onCancelar}
                    className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                    Cancelar
                </button>
                <button
                    onClick={onContinuar}
                    disabled={!selectedLpn}
                    className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
                >
                    Continuar
                </button>
            </div>
        </div>
    );
};