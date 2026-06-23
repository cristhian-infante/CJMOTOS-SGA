import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { Barcode, Layers, Tag, Bike, Package, HelpCircle, ArrowLeftRight, User, Calendar } from 'lucide-react';
import { Producto } from '../../../types/producto';
import { ProductsTrash } from '../actions/ProductsTrash';

// Asegúrate de importar tu función formatMoneda
const formatMoneda = (valor: number | string) =>
    new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(valor));

export const productsColumnsTrash = (onRestore: (producto: Producto) => void): ColumnDef<Producto>[] => [
    {
        accessorKey: 'nombre',
        header: 'PRODUCTO',
        cell: ({ row }) => {
            const { nombre, categoria, marca, imagen_principal } = row.original;
            const url = imagen_principal ? `/storage/${imagen_principal}` : null;

            return (
                <div className="flex items-center gap-3 max-w-[280px]">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-white p-1 shadow-sm">
                        <img
                            src={url || '/images/default.png'}
                            alt={nombre}
                            className="h-full w-full object-contain"
                            onError={(e) => { (e.target as HTMLImageElement).src = '/images/default.png'; }}
                        />
                    </div>

                    <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100" title={nombre}>{nombre}</span>
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-medium">
                            {categoria?.nombre && (
                                <span className="flex items-center gap-0.5 px-1.5 py-0.2 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md">
                                    <Layers size={10} className="opacity-70" /> {categoria.nombre}
                                </span>
                            )}
                            {marca?.nombre && (
                                <span className="flex items-center gap-0.5 px-1.5 py-0.2 bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 rounded-md">
                                    <Tag size={10} className="opacity-70" /> {marca.nombre}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        id: 'codigos',
        header: 'CÓDIGOS / SKU',
        cell: ({ row }) => (
            <div className="flex flex-col gap-0.5 text-xs font-medium">
                <span className="text-zinc-700 font-mono">SKU: {row.original.codigo_sku}</span>
                {row.original.codigo_barras && (
                    <span className="text-[11px] text-zinc-400 flex items-center gap-1 font-mono">
                        <Barcode size={12} /> {row.original.codigo_barras}
                    </span>
                )}
            </div>
        ),
    },
    {
        id: 'tipo',
        header: 'TIPO',
        cell: ({ row }) => {
            const esVehiculo = Boolean(row.original.es_vehiculo);
            return (
                <Badge variant="outline" className={`gap-1 rounded-md px-2 text-[10px] ${esVehiculo ? 'text-blue-600' : 'text-purple-600'}`}>
                    {esVehiculo ? <Bike size={12} /> : <Package size={12} />}
                    {esVehiculo ? 'Vehículo' : 'Repuesto'}
                </Badge>
            );
        },
    },

    {
        id: 'eliminado_por',
        header: 'ELIMINADO POR',
        cell: ({ row }) => {
            const usuario = row.original.eliminado_por;
            const fecha = row.original.deleted_at;
            if (!fecha) return null;
            const date = new Date(fecha);

            return (
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold tracking-tight uppercase">
                        <User size={13} className="text-zinc-400" />
                        <span className="text-blue-600 dark:text-blue-400">@{usuario?.username || 'SISTEMA'}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                        <Calendar size={11} />
                        <span className="capitalize">
                            {date
                                .toLocaleDateString('es-US', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit',
                                    hour12: true,
                                })
                                .replace('.', '')}
                        </span>
                    </div>
                </div>
            );
        },
    },

    {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
            <div className="flex justify-end pr-2">
                <ProductsTrash row={row} />
            </div>
        ),
    },
];