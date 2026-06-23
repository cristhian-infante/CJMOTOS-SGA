import { Badge } from '@/components/ui/badge';
import { ColumnDef } from '@tanstack/react-table';
import { Barcode, Layers, Tag, Bike, Package, HelpCircle, ArrowLeftRight, User, Calendar, TrendingUp, TrendingDown } from 'lucide-react';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Producto } from '../../../types/producto';

import { ProductsAction } from '../actions/ProductsAction';
import { RUTE_PRODUCTS_PATHS } from '@/lib/paths';

// Formateador de moneda
const formatMoneda = (valor: number | string) =>
    new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(valor));

export const productsColumns = (onEdit: (producto: Producto) => void): ColumnDef<Producto>[] => [
    {
        accessorKey: 'nombre',
        header: 'PRODUCTO',
        cell: ({ row }) => {
            const { nombre, categoria, marca, imagen_principal, es_vehiculo } = row.original;
            const categoria_text = categoria?.nombre || "";
            const subPath = RUTE_PRODUCTS_PATHS[categoria_text] || RUTE_PRODUCTS_PATHS['Default'];
            const url = imagen_principal ? `/storage/${subPath}/${imagen_principal}` : '/storage/images/no-image.png';
            const fallbackUrl = '/storage/images/no-image.png';

            return (
                <div className="flex items-center gap-3 max-w-[280px]">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-white p-1 shadow-sm">
                        <img
                            src={url}
                            alt={nombre}
                            className="h-full w-full object-contain"
                            onError={(e) => { (e.target as HTMLImageElement).src = fallbackUrl }}
                        />
                    </div>

                    <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100" title={nombre}>
                            {nombre}
                        </span>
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
                            {/* Indicador de stock bajo */}
                            {!es_vehiculo && Number(row.original.stock_general) <= Number(row.original.stock_minimo_alerta) && (
                                <span className="flex items-center gap-0.5 px-1.5 py-0.2 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-md">
                                    <TrendingDown size={10} /> Stock Bajo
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
                <Badge variant="outline" className={`gap-1 rounded-md px-2 text-[10px] ${esVehiculo ? 'text-blue-600 border-blue-200 bg-blue-50' : 'text-purple-600 border-purple-200 bg-purple-50'}`}>
                    {esVehiculo ? <Bike size={12} /> : <Package size={12} />}
                    {esVehiculo ? 'Vehículo' : 'Repuesto'}
                </Badge>
            );
        },
    },
    {
        id: 'inventario',
        header: 'STOCK',
        cell: ({ row }) => {
            const p = row.original;

            // Stock actual basado en el tipo de producto
            let stockActual = 0;
            if (p.es_vehiculo) {
                stockActual = Number(p.cantidad_vehiculos) || 0;
            } else {
                stockActual = Number(p.stock_general) || 0;
            }

            const minAlerta = Number(p.stock_minimo_alerta) || 0;
            const unidad = p.unidad_medida === 'unidad' ? 'unidad(es)' : p.unidad_medida;
            const isLowStock = stockActual <= minAlerta && stockActual > 0;
            const isOutOfStock = stockActual === 0;

            // Extraer información del primer lote
            const primerLote = p.lotes && p.lotes.length > 0 ? p.lotes[0] : null;
            const cantidadComprada = primerLote?.cantidad_comprada ? Number(primerLote.cantidad_comprada) : 0;

            return (
                <div className="flex flex-col gap-0.5">
                    {/* Stock principal */}
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 text-sm font-medium">
                            <span className={`text-sm font-black font-mono ${isOutOfStock ? 'text-zinc-400' :
                                    isLowStock ? 'text-amber-600 dark:text-amber-400' :
                                        'text-zinc-900 dark:text-zinc-100'
                                }`}>
                                {stockActual}
                            </span>
                        </div>
                        <span className="text-[10px] text-zinc-400 font-medium lowercase">
                            {unidad}
                        </span>
                        {isLowStock && !isOutOfStock && (
                            <span className="text-[9px] px-1.5 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 rounded-full">
                                Bajo
                            </span>
                        )}
                        {isOutOfStock && (
                            <span className="text-[9px] px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded-full">
                                Agotado
                            </span>
                        )}
                    </div>

                    {/* Tooltip con información detallada */}
                    <TooltipProvider delayDuration={150}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button type="button" className="text-zinc-400 hover:text-zinc-600 transition-colors w-fit">
                                    <HelpCircle size={13} className="opacity-60" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent className="bg-zinc-900 border border-zinc-800 text-zinc-100 p-3 text-xs rounded-md shadow-xl max-w-xs">
                                <p className="font-bold border-b border-zinc-800 pb-1.5 mb-1.5 flex items-center gap-1">
                                    📊 Detalle de inventario
                                </p>

                                <div className="flex flex-col gap-1.5 text-[11px]">
                                    {/* Stock actual */}
                                    <div className="flex justify-between items-center">
                                        <span className="text-zinc-400">Stock actual:</span>
                                        <span className="font-bold text-emerald-400">{stockActual} {unidad}</span>
                                    </div>

                                    {/* Para vehículos */}
                                    {p.es_vehiculo ? (
                                        <div className="flex justify-between items-center">
                                            <span className="text-zinc-400">Unidades físicas:</span>
                                            <span className="font-bold text-blue-400">{p.cantidad_vehiculos || 0}</span>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Para repuestos */}
                                            <div className="flex justify-between items-center">
                                                <span className="text-zinc-400">Stock total sistema:</span>
                                                <span className="font-bold text-blue-400">{p.cantidad_repuestos_total || 0}</span>
                                            </div>
                                            <div className="flex justify-between items-center">
                                                <span className="text-zinc-400">Stock general:</span>
                                                <span className="font-bold text-blue-400">{p.stock_general || 0}</span>
                                            </div>
                                        </>
                                    )}

                                    {/* Total ingresado */}
                                    <div className="flex justify-between items-center">
                                        <span className="text-zinc-400">Total ingresado:</span>
                                        <span className="font-bold text-emerald-400">{p.total_ingresado || 0}</span>
                                    </div>

                                    {/* Cantidad de lotes */}
                                    <div className="flex justify-between items-center">
                                        <span className="text-zinc-400">Cantidad de lotes:</span>
                                        <span className="font-bold text-purple-400">{p.cantidad_lotes || 0}</span>
                                    </div>

                                    {/* Último lote comprado */}
                                    {cantidadComprada > 0 && (
                                        <div className="flex justify-between items-center">
                                            <span className="text-zinc-400">Último lote comprado:</span>
                                            <span className="font-bold text-purple-400">{cantidadComprada} unds</span>
                                        </div>
                                    )}

                                    {/* Stock mínimo alerta */}
                                    <div className="flex justify-between items-center">
                                        <span className="text-zinc-400">Stock mínimo alerta:</span>
                                        <span className={`font-bold ${isLowStock ? 'text-amber-400' : 'text-zinc-400'}`}>
                                            {minAlerta} {unidad}
                                        </span>
                                    </div>
                                </div>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            );
        },
    },
    {
        id: 'precios',
        header: 'PRECIOS',
        cell: ({ row }) => {
            const p = row.original;
            // Tomar precios del primer lote (o del último según orden)
            const primerLote = p.lotes && p.lotes.length > 0 ? p.lotes[0] : null;
            const precioVenta = primerLote ? Number(primerLote.precio_venta_publico) : 0;
            const precioCompra = primerLote ? Number(primerLote.precio_compra_unitario) : 0;
            const margen = precioVenta - precioCompra;
            const margenPorcentaje = precioCompra > 0 ? (margen / precioCompra) * 100 : 0;

            return (
                <div className="flex flex-col text-xs">
                    <div className="flex items-center gap-1">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            {formatMoneda(precioVenta)}
                        </span>
                        {margen > 0 && (
                            <span className="text-[9px] text-green-500 flex items-center gap-0.5">
                                <TrendingUp size={9} /> +{margenPorcentaje.toFixed(0)}%
                            </span>
                        )}
                    </div>
                    <span className="text-zinc-400 text-[10px]">
                        Costo: {formatMoneda(precioCompra)}
                    </span>
                </div>
            );
        },
    },
    {
        id: 'lotes_info',
        header: 'LOTES',
        cell: ({ row }) => {
            const lotes = row.original.lotes || [];
            const totalIngresado = Number(row.original.total_ingresado) || 0;
            const totalLotes = lotes.length;

            if (totalLotes === 0) return <span className="text-zinc-400 text-xs">-</span>;

            return (
                <TooltipProvider delayDuration={150}>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button className="flex flex-col items-start text-xs cursor-help">
                                <span className="font-mono font-bold">{totalLotes} lote(s)</span>
                                <span className="text-[10px] text-zinc-400">
                                    Total: {totalIngresado} unds
                                </span>
                            </button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-zinc-900 border border-zinc-800 text-zinc-100 p-2 text-xs rounded-md max-w-xs">
                            <p className="font-bold border-b border-zinc-800 pb-1 mb-1">Detalle de lotes:</p>
                            <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
                                {lotes.map((lote) => (
                                    <div key={lote.id} className="flex justify-between gap-3 text-[11px]">
                                        <span className="text-zinc-400 font-mono">{lote.numero_lote}</span>
                                        <div className="flex gap-2">
                                            <span className="text-emerald-400">
                                                Ing: {lote.cantidad_comprada || 0}
                                            </span>
                                            <span className="text-blue-400">
                                                P.Comp: {formatMoneda(lote.precio_compra_unitario)}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            );
        },
    },
    {
        id: 'registrado_por',
        header: 'REGISTRADO POR',
        cell: ({ row }) => {
            const usuario = row.original.creado_por;
            const fecha = row.original.created_at;
            if (!fecha) return <span className="text-zinc-400 text-xs">-</span>;

            const date = new Date(fecha);
            const dateString = date.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });

            return (
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold tracking-tight uppercase">
                        <User size={13} className="text-zinc-400" />
                        <span className="text-blue-600 dark:text-blue-400">
                            @{usuario?.username || 'SISTEMA'}
                        </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                        <Calendar size={10} />
                        <span>{dateString}</span>
                    </div>
                </div>
            );
        },
    },
    {
        id: 'actualizado_por',
        header: 'ACTUALIZADO POR',
        cell: ({ row }) => {
            const usuario = row.original.actualizado_por;
            const fecha = row.original.updated_at;
            if (!fecha || fecha === row.original.created_at) return <span className="text-zinc-400 text-xs">-</span>;

            const date = new Date(fecha);
            const dateString = date.toLocaleDateString('es-ES', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });

            return (
                <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold tracking-tight uppercase">
                        <User size={13} className="text-zinc-400" />
                        <span className="text-blue-600 dark:text-blue-400">
                            @{usuario?.username || 'SISTEMA'}
                        </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                        <Calendar size={10} />
                        <span>{dateString}</span>
                    </div>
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
                    variant="outline"
                    className={`gap-1.5 rounded-full border-none px-2.5 py-0.5 text-[11px] font-semibold ${activo
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400'
                        }`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${activo ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
                    {activo ? 'Activo' : 'Inactivo'}
                </Badge>
            );
        },
    },
    {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
            <div className="flex justify-end pr-2">
                <ProductsAction row={row} onEdit={onEdit} />
            </div>
        ),
    },
];