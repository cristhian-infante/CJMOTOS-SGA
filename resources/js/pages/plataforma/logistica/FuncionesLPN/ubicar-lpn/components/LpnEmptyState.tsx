import { QrCode, ScanBarcode } from 'lucide-react';

interface Props {
    onScan: () => void;
}

export function LpnEmptyState({ onScan }: Props) {
    return (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <QrCode
                size={48}
                className="mx-auto text-gray-400 mb-3"
            />

            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
                No hay LPN seleccionado
            </h3>

            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                Escanea el código de un LPN para continuar
            </p>

            <button
                onClick={onScan}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
            >
                <ScanBarcode size={18} />
                Escanear LPN
            </button>
        </div>
    );
}