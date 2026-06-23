import { CheckCircle } from 'lucide-react';
import { Ubicacion } from '../types/types';

interface Props {
    ubicacion: Ubicacion;
    onClear: () => void;
}

export function UbicacionEscaneada({
    ubicacion,
    onClear,
}: Props) {
    return (
        <div className="mx-4 mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <CheckCircle
                        size={16}
                        className="text-green-500"
                    />

                    <span className="text-xs font-medium text-green-700 dark:text-green-400">
                        Última ubicación escaneada
                    </span>
                </div>

                <button
                    type="button"
                    onClick={onClear}
                    className="text-xs text-gray-500 hover:text-gray-700"
                >
                    Limpiar
                </button>
            </div>

            <div className="mt-2">
                <p className="font-mono font-medium">
                    {ubicacion.codigo_barras}
                </p>

                <p className="text-xs text-gray-500">
                    Pasillo {ubicacion.pasillo}
                    {' · '}
                    Rack {ubicacion.rack}
                    {' · '}
                    Nivel {ubicacion.nivel}
                </p>
            </div>
        </div>
    );
}