import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import {
    Barcode,
    Bike,
    Package,
    Layers,
    Tag,
    User,
    Calendar,
} from 'lucide-react';
import { Link, router } from '@inertiajs/react';

import { Producto } from '../../../types/producto-index';
import { ProductsAction } from '../actions/ProductsAction';
import { RUTE_PRODUCTS_PATHS } from '@/lib/paths';
import { Button } from '@/components/ui/button';

export const productsColumns = (
    onEdit: (producto: Producto) => void,
): ColumnDef<Producto>[] => [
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
            id: 'sku',
            header: 'SKU / CÓDIGO',
            cell: ({ row }) => {
                const producto = row.original;
                const handleClick = () => {
                    router.get(route("productos.show", { codigo_barras: row.original.codigo_barras }));
                };
                return (
                    <div className="flex flex-col">
                        <Button variant="link"
                            onClick={handleClick}
                            className="h-auto p-0 font-mono text-blue-600"
                        >
                            {producto.codigo_sku}
                        </Button>

                        {producto.codigo_barras && (
                            <span className="flex items-center gap-1 text-[11px] text-zinc-500 font-mono">
                                <Barcode size={11} />
                                {producto.codigo_barras}
                            </span>
                        )}
                    </div>
                );
            },
        },

        {
            id: 'tipo',
            header: 'TIPO',
            cell: ({ row }) => {
                const esVehiculo = row.original.es_vehiculo;

                return (
                    <Badge
                        variant="outline"
                        className={
                            esVehiculo
                                ? 'border-blue-200 bg-blue-50 text-blue-700'
                                : 'border-purple-200 bg-purple-50 text-purple-700'
                        }
                    >
                        {esVehiculo ? (
                            <>
                                <Bike className="mr-1 h-3 w-3" />
                                Vehículo
                            </>
                        ) : (
                            <>
                                <Package className="mr-1 h-3 w-3" />
                                Repuesto
                            </>
                        )}
                    </Badge>
                );
            },
        },

        {
            id: 'stock',
            header: 'STOCK',
            cell: ({ row }) => {
                const producto = row.original;

                const stock = Number(producto.stock_actual);

                const bajoStock =
                    stock <= Number(producto.stock_minimo_alerta);

                return (
                    <div className="flex flex-col">
                        <span
                            className={`font-mono text-sm font-bold ${bajoStock
                                ? 'text-red-600'
                                : 'text-emerald-600'
                                }`}
                        >
                            {stock}
                        </span>

                        <span className="text-[11px] text-zinc-500">
                            {producto.unidad_medida}
                        </span>
                    </div>
                );
            },
        },

        {
            id: 'creado',
            header: 'CREADO',
            cell: ({ row }) => {
                const usuario = row.original.creado_por;

                return (
                    <div className="flex flex-col">
                        <span className="font-medium text-xs">
                            @{usuario?.username ?? 'SISTEMA'}
                        </span>

                        <span className="text-[11px] text-zinc-500">
                            {new Date(row.original.created_at).toLocaleDateString('es-PE')}
                        </span>
                    </div>
                );
            },
        },
        {
            id: 'actualizado',
            header: 'ACTUALIZADO',
            cell: ({ row }) => {
                const usuario = row.original.actualizado_por;

                return (
                    <div className="flex flex-col">
                        <span className="font-medium text-xs">
                            @{usuario?.username ?? 'SISTEMA'}
                        </span>

                        <span className="text-[11px] text-zinc-500">
                            {new Date(row.original.updated_at).toLocaleDateString('es-PE')}
                        </span>
                    </div>
                );
            },
        },

        {
            accessorKey: 'esta_activo',
            header: 'ESTADO',
            cell: ({ row }) => {
                const activo = row.original.esta_activo;

                return (
                    <Badge
                        className={
                            activo
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-zinc-100 text-zinc-600'
                        }
                    >
                        {activo ? 'Activo' : 'Inactivo'}
                    </Badge>
                );
            },
        },

        {
            id: 'actions',
            header: '',
            cell: ({ row }) => (
                <div className="flex justify-end">
                    <ProductsAction
                        row={row}
                        onEdit={onEdit}
                    />
                </div>
            ),
        },
    ];