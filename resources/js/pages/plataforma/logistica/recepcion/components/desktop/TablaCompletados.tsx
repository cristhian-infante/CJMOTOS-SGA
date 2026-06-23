import { Package, Truck, CheckCircle } from 'lucide-react';
import { Pagination } from './Pagination';

interface TablaCompletadosProps {
    itemsCompletados: any[];
    completadosPaginados: any[];
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

export const TablaCompletados = ({
    itemsCompletados,
    completadosPaginados,
    currentPage,
    totalPages,
    onPageChange,
}: TablaCompletadosProps) => {
    if (!itemsCompletados || itemsCompletados.length === 0) return null;

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                        Items empaquetados ({itemsCompletados.length})
                    </h3>
                </div>
                <span className="text-sm text-gray-500">
                    Mostrando {completadosPaginados.length} de {itemsCompletados.length}
                </span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                <table className="w-full">
                    <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Tipo</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Nombre</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">SKU / VIN</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Lote</th>
                            <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Cant.</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">LPN</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Fecha</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {completadosPaginados.map((item: any, idx: number) => (
                            <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                <td className="whitespace-nowrap px-4 py-3">
                                    {item.tipo === 'producto' ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                            <Package className="h-3 w-3" />
                                            Producto
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                            <Truck className="h-3 w-3" />
                                            Vehículo
                                        </span>
                                    )}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{item.nombre}</td>
                                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">
                                    {item.tipo === 'producto' ? item.codigo_sku : item.nro_serie_chasis}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3">
                                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                        {item.lote_numero}
                                    </span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                    <span className="inline-flex items-center justify-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                                        {item.tipo === 'producto' ? item.cantidad_asignada : 1}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex flex-wrap gap-1">
                                        {item.asignaciones?.map((a: any, i: number) => (
                                            <span key={i} className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-mono text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                                {a.lpn_codigo}
                                            </span>
                                        ))}
                                        {item.asignacion && (
                                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-mono text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                                {item.asignacion.lpn_codigo}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-xs text-gray-500">
                                    {item.asignaciones?.[0]?.fecha 
                                        ? new Date(item.asignaciones[0].fecha).toLocaleDateString()
                                        : item.asignacion?.fecha 
                                            ? new Date(item.asignacion.fecha).toLocaleDateString()
                                            : '-'
                                    }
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