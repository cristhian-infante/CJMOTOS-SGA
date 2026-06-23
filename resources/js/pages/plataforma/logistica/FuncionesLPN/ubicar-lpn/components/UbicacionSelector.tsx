import { Navigation, ScanText } from 'lucide-react';

import { Ubicacion } from '../types/types';

import { UbicacionActual } from './UbicacionActual';
import { UbicacionEscaneada } from './UbicacionEscaneada';
import { UbicacionDisponibleCard } from './UbicacionDisponibleCard';

interface Props {
    ubicaciones: Ubicacion[];

    ubicacionActual?: Ubicacion | null;

    ubicacionEscaneada?: Ubicacion | null;

    selectedId: number | null;

    onSelect: (id: number) => void;

    onClearEscaneada: () => void;

    onScan: () => void;
}

export function UbicacionSelector({
    ubicaciones,
    ubicacionActual,
    ubicacionEscaneada,
    selectedId,
    onSelect,
    onClearEscaneada,
    onScan,
}: Props) {
    return (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">

            <div className="px-5 py-4 border-b">
                <div className="flex items-center justify-between">

                    <div className="flex items-center gap-2">
                        <Navigation
                            size={18}
                            className="text-indigo-500"
                        />

                        <h3 className="font-semibold">
                            Seleccionar ubicación
                        </h3>
                    </div>

                    <button
                        type="button"
                        onClick={onScan}
                        className="text-xs px-3 py-1.5 rounded-lg bg-gray-700 hover:bg-gray-800 text-white transition-colors"
                    >
                        <ScanText size={14} />
                    </button>
                </div>
            </div>

            {ubicacionEscaneada && (
                <UbicacionEscaneada
                    ubicacion={ubicacionEscaneada}
                    onClear={onClearEscaneada}
                />
            )}

            <div className="p-4">

                {ubicacionActual && (
                    <UbicacionActual
                        ubicacion={ubicacionActual}
                        selected={selectedId === ubicacionActual.id}
                        onSelect={() =>
                            onSelect(ubicacionActual.id)
                        }
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">

                    {ubicaciones.map((ubicacion) => (
                        <UbicacionDisponibleCard
                            key={ubicacion.id}
                            ubicacion={ubicacion}
                            selected={
                                selectedId === ubicacion.id
                            }
                            onSelect={() =>
                                onSelect(ubicacion.id)
                            }
                        />
                    ))}
                </div>
            </div>
        </div>
    );
}