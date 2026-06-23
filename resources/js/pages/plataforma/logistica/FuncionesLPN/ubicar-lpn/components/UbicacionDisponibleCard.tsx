import { Ubicacion } from '../types/types';

interface Props {
    ubicacion: Ubicacion;
    selected: boolean;
    onSelect: () => void;
}

export function UbicacionDisponibleCard({
    ubicacion,
    selected,
    onSelect,
}: Props) {
    return (
        <label
            className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                selected
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
            }`}
        >
            <input
                type="radio"
                checked={selected}
                onChange={onSelect}
                className="mt-1 text-indigo-600"
            />

            <div className="flex-1">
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

                <p className="text-xs text-gray-400 mt-1">
                    {ubicacion.tipo_almacenamiento}
                </p>
            </div>
        </label>
    );
}