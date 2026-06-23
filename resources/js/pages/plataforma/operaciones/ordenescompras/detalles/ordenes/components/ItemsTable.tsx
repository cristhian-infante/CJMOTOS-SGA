import { Package } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CompraDetalle, DetalleCompraShow } from '../../../types';
import { ESTADOS_VALIDACION_RECEPCION, formatCurrency, getCantidadRecibidaReal, getEstadoDisplay, getLineasCompra } from './utils';


interface ItemsTableProps {
    detalleCompra: DetalleCompraShow;
}

export default function ItemsTable({ detalleCompra }: ItemsTableProps) {
    const lineasCompra = getLineasCompra(detalleCompra);
    const estado = detalleCompra.estado;

    // Determinar si debemos mostrar validación de discrepancias
    const debeValidarDiscrepancias = ESTADOS_VALIDACION_RECEPCION.includes(estado);
    const esRecepcionCompleta = estado === 'recibido';

    return (
        <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl shadow-sm overflow-hidden print:hidden">
            <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-2 bg-zinc-50/50 dark:bg-zinc-900/50">
                <Package className="h-4 w-4 text-zinc-500" />
                <h2 className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">
                    Items Financiados en la Orden
                </h2>
                <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    Estado: {getEstadoDisplay(estado)}
                </span>
            </div>

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader className="bg-zinc-50/70 dark:bg-zinc-900/80">
                        <TableRow>
                            <TableHead className="px-5 py-3 font-bold text-zinc-500">Descripción Comercial</TableHead>
                            <TableHead className="text-center font-bold text-zinc-500">Clase</TableHead>
                            <TableHead className="text-right font-bold text-zinc-500">Precio Unitario</TableHead>
                            <TableHead className="text-center font-bold text-zinc-500">Pactado</TableHead>
                            <TableHead className="text-center font-bold text-zinc-500">Recibido</TableHead>
                            <TableHead className="text-right font-bold text-zinc-500">Subtotal</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {lineasCompra.map((item: CompraDetalle) => {
                            const recibidoReal = getCantidadRecibidaReal(detalleCompra, item.producto_id);
                            const cantidadPedida = Number(item.cantidad_pedida);
                            const tieneDiscrepancia = debeValidarDiscrepancias && recibidoReal !== cantidadPedida;
                            const esRecepcionParcial = estado === 'recibido_parcial' && recibidoReal < cantidadPedida && recibidoReal > 0;
                            const esCompletadoConObservacion = estado === 'recibido' && recibidoReal !== cantidadPedida;

                            return (
                                <TableRow key={item.id} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-900/20">
                                    <TableCell className="px-5 py-3.5">
                                        <div className="font-bold text-zinc-800 dark:text-zinc-100">
                                            {item.producto?.nombre}
                                        </div>
                                        <div className="text-xs font-mono text-zinc-400 mt-0.5">
                                            SKU: {item.producto?.codigo_sku}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center">
                                        {item.producto?.es_vehiculo === 1 ? 'Vehículo' : 'Repuesto'}
                                    </TableCell>
                                    <TableCell className="text-right font-mono text-zinc-600 dark:text-zinc-300">
                                        {formatCurrency(item.precio_unitario)}
                                    </TableCell>
                                    <TableCell className="text-center font-bold text-zinc-700 dark:text-zinc-300">
                                        {cantidadPedida}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        {tieneDiscrepancia ? (
                                            <div className="flex flex-col items-center gap-0.5">
                                                <span className="font-extrabold bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 px-2 py-0.5 rounded">
                                                    {recibidoReal}
                                                </span>
                                                {esRecepcionParcial && (
                                                    <span className="text-[10px] text-amber-600 dark:text-amber-500 font-medium">
                                                        Pendiente: {cantidadPedida - recibidoReal}
                                                    </span>
                                                )}
                                                {esCompletadoConObservacion && (
                                                    <span className="text-[10px] text-orange-600 dark:text-orange-500 font-medium">
                                                        Con observación
                                                    </span>
                                                )}
                                            </div>
                                        ) : (
                                            <span className={`font-semibold px-2 py-0.5 rounded ${esRecepcionCompleta && recibidoReal === cantidadPedida && cantidadPedida > 0
                                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                                                : recibidoReal === 0 && debeValidarDiscrepancias
                                                    ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
                                                    : 'text-zinc-900 dark:text-zinc-100'
                                                }`}>
                                                {recibidoReal}
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right font-bold font-mono text-zinc-900 dark:text-zinc-50">
                                        {formatCurrency(item.subtotal)}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>

            {/* Mensajes de estado según el tipo de recepción */}
            {estado === 'recibido_parcial' && (
                <div className="px-5 py-3 border-t border-amber-200 dark:border-amber-800/50 bg-amber-50/50 dark:bg-amber-950/20">
                    <p className="text-sm text-amber-700 dark:text-amber-400 flex items-center gap-2">
                        <span className="text-lg">⚠️</span>
                        Recepción Parcial: Algunos items están pendientes de recibir.
                    </p>
                </div>
            )}

            {estado === 'recibido' && (
                <div className="px-5 py-3 border-t border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/50 dark:bg-emerald-950/20">
                    <p className="text-sm text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                        <span className="text-lg">✅</span>
                        Recepción Completa: Todos los items han sido recibidos correctamente.
                    </p>
                </div>
            )}
        </div>
    );
}