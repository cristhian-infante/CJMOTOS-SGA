import { Plus } from 'lucide-react';

interface TablaProductosProps {
    itemsPendientes: any[];
    onAsignar: (item: any) => void;
}

export const TablaProductos = ({ itemsPendientes, onAsignar }: TablaProductosProps) => {
    if (!itemsPendientes || itemsPendientes.length === 0) return null;

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                    📦 Productos por empaquetar
                </h3>
                <span className="text-sm text-gray-500">
                    {itemsPendientes.length} producto(s) pendiente(s)
                </span>
            </div>
            <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                <table className="w-full">
                    <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Producto</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">SKU</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Código Barras</th>
                            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Lote</th>
                            <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Pendiente</th>
                            <th className="px-4 py-3 text-center text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">Acción</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {itemsPendientes.map((item: any) => (
                            <tr key={item.detalle_id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-900 dark:text-white">{item.nombre}</td>
                                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{item.codigo_sku}</td>
                                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">{item.codigo_barras || '-'}</td>
                                <td className="whitespace-nowrap px-4 py-3">
                                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                                        {item.lote_numero}
                                    </span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                    <span className="inline-flex items-center justify-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                                        {item.cantidad_pendiente}
                                    </span>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-center">
                                    <button
                                        onClick={() => onAsignar(item)}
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
        </div>
    );
};