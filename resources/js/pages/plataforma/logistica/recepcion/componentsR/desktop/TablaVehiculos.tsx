import { Plus } from 'lucide-react';
import { Pagination } from './Pagination';

interface TablaVehiculosProps {
    vehiculosPendientes: any[];
    vehiculosPaginados: any[];
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onAsignar: (vehiculo: any) => void;
}

export const TablaVehiculos = ({
    vehiculosPendientes,
    vehiculosPaginados,
    currentPage,
    totalPages,
    onPageChange,
    onAsignar,
}: TablaVehiculosProps) => {
    if (!vehiculosPendientes || vehiculosPendientes.length === 0) return null;

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                    🚗 Vehículos por empaquetar
                </h3>
                <span className="text-sm text-gray-500">
                    {vehiculosPendientes.length} vehículo(s) pendiente(s)
                </span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                <table className="w-full">
                    <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Vehículo</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">VIN</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Motor</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Color</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Lote</th>
                            <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {vehiculosPaginados.map((vehiculo: any) => (
                            <tr key={vehiculo.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 dark:text-white">{vehiculo.nombre}</td>
                                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{vehiculo.nro_serie_chasis}</td>
                                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{vehiculo.nro_motor || '-'}</td>
                                <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{vehiculo.color_nombre || '-'}</td>
                                <td className="whitespace-nowrap px-4 py-3">
                                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                        {vehiculo.lote_numero}
                                    </span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                    <button
                                        onClick={() => onAsignar(vehiculo)}
                                        className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
                                    >
                                        <Plus className="h-3 w-3" />
                                        Asignar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
        </div>
    );
};