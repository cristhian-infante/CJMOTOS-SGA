import { Calendar, Truck, User, Building2, CheckCircle2, MapPin, FileText, Ship } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DetalleCompraShow } from '../../../types';
import { formatCurrency, formatDate, getEstadoBadgeClass, getEstadoDisplay } from './utils';


interface HeaderInfoProps {
    detalleCompra: DetalleCompraShow;
}

export default function HeaderInfo({ detalleCompra }: HeaderInfoProps) {
    return (
        <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl p-6 shadow-sm print:hidden">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5 mb-5">
                <div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">
                            ORDEN DE COMPRA: {detalleCompra.numero_orden}
                        </h1>
                        <Badge
                            variant="outline"
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${getEstadoBadgeClass(detalleCompra.estado)}`}
                        >
                            {getEstadoDisplay(detalleCompra.estado)}
                        </Badge>
                    </div>
                    <div className="flex flex-wrap gap-3 mt-2">
                        <p className="text-xs text-zinc-400 font-medium uppercase tracking-wider">
                            Tipo de Operación: <span className="font-bold text-zinc-700 dark:text-zinc-300 capitalize">
                                {detalleCompra.tipo_compra?.replace('_', ' ')}
                            </span>
                        </p>
                        {detalleCompra.incoterm && (
                            <p className="text-xs text-zinc-400 font-medium">
                                Incoterm: <span className="font-bold text-zinc-700 dark:text-zinc-300">{detalleCompra.incoterm}</span>
                                {detalleCompra.lugar_incoterm && ` - ${detalleCompra.lugar_incoterm}`}
                            </p>
                        )}
                        {detalleCompra.moneda && detalleCompra.moneda !== 'PEN' && (
                            <p className="text-xs text-zinc-400 font-medium">
                                Tipo Cambio: <span className="font-bold text-zinc-700 dark:text-zinc-300">{detalleCompra.tipo_cambio}</span>
                            </p>
                        )}
                    </div>
                </div>

                <div className="text-left md:text-right">
                    <span className="text-xs text-zinc-400 block font-bold uppercase tracking-wider">
                        Monto Total de Operación
                    </span>
                    <span className="text-3xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight font-mono">
                        {formatCurrency(detalleCompra.total)}
                    </span>
                    {detalleCompra.moneda !== 'PEN' && (
                        <p className="text-xs text-zinc-400 mt-1">
                            Moneda: {detalleCompra.moneda}
                        </p>
                    )}
                </div>
            </div>

            {/* Información corporativa - Fila 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-5">
                <div className="flex gap-3">
                    <Building2 className="h-5 w-5 text-zinc-400 shrink-0" />
                    <div>
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Proveedor Emisor</h4>
                        <p className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
                            {detalleCompra.proveedor?.razon_social}
                        </p>
                        {detalleCompra.proveedor?.ruc && (
                            <p className="text-xs text-zinc-400">RUC: {detalleCompra.proveedor.ruc}</p>
                        )}
                    </div>
                </div>

                <div className="flex gap-3">
                    <Truck className="h-5 w-5 text-zinc-400 shrink-0" />
                    <div>
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Punto de Destino</h4>
                        <p className="text-sm font-bold text-zinc-800 dark:text-zinc-100">
                            {detalleCompra.sucursal_destino?.nombre}
                        </p>
                        {detalleCompra.sucursal_destino?.direccion && (
                            <p className="text-xs text-zinc-400 truncate max-w-[200px]">
                                {detalleCompra.sucursal_destino.direccion}
                            </p>
                        )}
                    </div>
                </div>

                <div className="flex gap-3">
                    <Calendar className="h-5 w-5 text-zinc-400 shrink-0" />
                    <div>
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Fecha Estimada OC</h4>
                        <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                            {formatDate(detalleCompra.fecha_llegada_estimada)}
                        </p>
                    </div>
                </div>

                <div className="flex gap-3">
                    <User className="h-5 w-5 text-zinc-400 shrink-0" />
                    <div>
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Operador Responsable</h4>
                        <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                            {detalleCompra.creado_por?.nombres || 'Administrador'}
                            {detalleCompra.creado_por?.apellidos && ` ${detalleCompra.creado_por.apellidos}`}
                        </p>
                    </div>
                </div>
            </div>

            {/* Información de importación - Fila 2 (solo si es internacional) */}
            {detalleCompra.tipo_compra === 'internacional' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-5 pt-3 border-t border-zinc-100 dark:border-zinc-900">
                    {detalleCompra.nro_bl && (
                        <div className="flex gap-3">
                            <Ship className="h-5 w-5 text-zinc-400 shrink-0" />
                            <div>
                                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">N° BL / Guía</h4>
                                <p className="text-sm font-mono text-zinc-700 dark:text-zinc-200">
                                    {detalleCompra.nro_bl}
                                </p>
                            </div>
                        </div>
                    )}
                    {detalleCompra.nro_dua && (
                        <div className="flex gap-3">
                            <FileText className="h-5 w-5 text-zinc-400 shrink-0" />
                            <div>
                                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">N° DUA</h4>
                                <p className="text-sm font-mono text-zinc-700 dark:text-zinc-200">
                                    {detalleCompra.nro_dua}
                                </p>
                            </div>
                        </div>
                    )}
                    {detalleCompra.lugar_incoterm && (
                        <div className="flex gap-3">
                            <MapPin className="h-5 w-5 text-zinc-400 shrink-0" />
                            <div>
                                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Lugar Incoterm</h4>
                                <p className="text-sm text-zinc-700 dark:text-zinc-200">
                                    {detalleCompra.lugar_incoterm}
                                </p>
                            </div>
                        </div>
                    )}
                    <div className="flex gap-3">
                        <div className="w-5" />
                        <div>
                            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Estado Pago</h4>
                            <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200 capitalize">
                                {detalleCompra.estado_pago}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Desglose de costos - Fila 3 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 mb-5 pt-3 border-t border-zinc-100 dark:border-zinc-900">
                <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Impuestos</h4>
                    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                        {formatCurrency(detalleCompra.impuestos)}
                    </p>
                </div>
                <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Gastos Envío</h4>
                    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                        {formatCurrency(detalleCompra.gastos_envio)}
                    </p>
                </div>
                <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Seguro</h4>
                    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                        {formatCurrency(detalleCompra.seguro || 0)}
                    </p>
                </div>
                <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Gastos Aduana</h4>
                    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                        {formatCurrency(detalleCompra.gastos_aduana || 0)}
                    </p>
                </div>
                <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Subtotal</h4>
                    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                        {formatCurrency(Number(detalleCompra.total) - Number(detalleCompra.impuestos) - Number(detalleCompra.gastos_envio) - Number(detalleCompra.seguro || 0) - Number(detalleCompra.gastos_aduana || 0))}
                    </p>
                </div>
                <div>
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Método Pago</h4>
                    <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                        {detalleCompra.metodo_pago?.nombre}
                    </p>
                </div>
            </div>

            {/* Observaciones */}
            {detalleCompra.observaciones && (
                <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-900">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-1">Observaciones</h4>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 italic">
                        {detalleCompra.observaciones}
                    </p>
                </div>
            )}

            {/* Estado de recepción */}
            {detalleCompra.fecha_llegada_real && (
                <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-900 flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50/40 dark:bg-emerald-950/10 px-3 py-2 rounded-lg">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                        ✓ Cierre de Inventario en Almacén: Mercadería recibida e integrada físicamente el {formatDate(detalleCompra.fecha_llegada_real)}.
                    </span>
                </div>
            )}
        </div>
    );
}