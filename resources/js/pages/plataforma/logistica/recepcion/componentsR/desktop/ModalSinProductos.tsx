import { AlertCircle } from 'lucide-react';

interface ModalSinProductosProps {
    isOpen: boolean;
    onClose: () => void;
}

export const ModalSinProductos = ({ isOpen, onClose }: ModalSinProductosProps) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl dark:bg-gray-800">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                    <AlertCircle className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                </div>
                <h2 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
                    ¡Recepción completada!
                </h2>
                <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                    No quedan más productos o vehículos por empaquetar en esta orden.
                </p>
                <button
                    onClick={onClose}
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                    Volver a la lista
                </button>
            </div>
        </div>
    );
};