import { Home } from 'lucide-react';
import { Ubicacion } from '../types/types';

interface Props {
    ubicacion: Ubicacion;
    selected: boolean;
    onSelect: () => void;
}

export function UbicacionActual({
    ubicacion,
    selected,
    onSelect,
}: Props) {
    return (
        <div className="mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <label className="flex items-center gap-3 cursor-pointer">
                <input
                    type="radio"
                    checked={selected}
                    onChange={onSelect}
                    className="text-indigo-600 focus:ring-indigo-500"
                />

                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <Home size={14} className="text-gray-500" />

                        <p className="font-mono font-medium text-gray-900 dark:text-white">
                            {ubicacion.codigo_barras} (Ubicación actual)
                        </p>
                    </div>

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Pasillo {ubicacion.pasillo}
                        {' · '}
                        Rack {ubicacion.rack}
                        {' · '}
                        Nivel {ubicacion.nivel}
                    </p>
                </div>
            </label>
        </div>
    );
}