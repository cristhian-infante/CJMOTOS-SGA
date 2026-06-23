import { Package, Truck } from 'lucide-react';

interface ConfirmStepProps {
    scannedItem: any;
    cantidad: number;
    selectedLpn: any;
    error: string;
    onAtras: () => void;
    onConfirmar: () => void;
}

export const ConfirmStep = ({
    scannedItem,
    cantidad,
    selectedLpn,
    error,
    onAtras,
    onConfirmar,
}: ConfirmStepProps) => {
    return (
        <div className="space-y-4">
            <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <h3 className="mb-3 font-medium text-gray-900 dark:text-white">Confirmar asignación</h3>
                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Item:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{scannedItem.nombre}</span>
                    </div>
                    {scannedItem.tipo === 'producto' && (
                        <div className="flex justify-between">
                            <span className="text-gray-500 dark:text-gray-400">Cantidad:</span>
                            <span className="font-medium text-gray-900 dark:text-white">{cantidad} unidades</span>
                        </div>
                    )}
                    <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">LPN destino:</span>
                        <span className="font-mono font-medium text-blue-600 dark:text-blue-400">{selectedLpn.codigo_lpn}</span>
                    </div>
                </div>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-400">
                    {error}
                </div>
            )}

            <div className="flex gap-3">
                <button
                    onClick={onAtras}
                    className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                    Atrás
                </button>
                <button
                    onClick={onConfirmar}
                    className="flex-1 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:bg-green-500 dark:hover:bg-green-600"
                >
                    Confirmar
                </button>
            </div>
        </div>
    );
};