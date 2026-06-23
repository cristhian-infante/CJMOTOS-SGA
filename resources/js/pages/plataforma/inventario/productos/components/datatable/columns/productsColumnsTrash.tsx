import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { Barcode, Layers, Tag, Bike, Package, HelpCircle, ArrowLeftRight, User, Calendar } from 'lucide-react';
import { Producto } from '../../../types/producto-index';
import { ProductsTrash } from '../actions/ProductsTrash';
import { RUTE_PRODUCTS_PATHS } from '@/lib/paths';

export const productsColumnsTrash = (onRestore: (producto: Producto) => void): ColumnDef<Producto>[] => [
    {
        accessorKey: 'nombre',
        header: 'PRODUCTO',
        cell: ({ row }) => {
            const producto = row.original;

            const categoriaText = producto.categoria?.nombre || '';

            const subPath =
                RUTE_PRODUCTS_PATHS[categoriaText] ||
                RUTE_PRODUCTS_PATHS.Default;

            const imageUrl = producto.imagen_principal
                ? `/storage/${subPath}/${producto.imagen_principal}`
                : '/storage/images/no-image.png';

            return (
                <div className="flex items-center gap-3 min-w-[280px]">
                    <div className="h-12 w-12 overflow-hidden rounded-lg border bg-white">
                        <img
                            src={imageUrl}
                            alt={producto.nombre}
                            className="h-full w-full object-contain"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                    '/storage/images/no-image.png';
                            }}
                        />
                    </div>

                    <div className="flex flex-col">
                        <span className="font-semibold text-sm">
                            {producto.nombre}
                        </span>

                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            {producto.categoria && (
                                <span className="flex items-center gap-1 text-zinc-500">
                                    <Layers size={11} />
                                    {producto.categoria.nombre}
                                </span>
                            )}

                            {producto.marca && (
                                <span className="flex items-center gap-1 text-zinc-500">
                                    <Tag size={11} />
                                    {producto.marca.nombre}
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