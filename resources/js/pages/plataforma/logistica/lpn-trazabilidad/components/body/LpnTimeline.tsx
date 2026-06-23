import { Badge } from '@/components/ui/badge';
import { MapPin, Package, Truck, AlertCircle, History, User, ArrowRight } from 'lucide-react';
import { LpnTrazabilidadItem } from '../../types/types';
import { JSX } from 'react';

const getTimelineIcon = (tipo: string) => {
    const icons: Record<string, JSX.Element> = {
        CREACION: <Package className="h-4 w-4" />,
        TRANSFERENCIA_SALIDA: <Truck className="h-4 w-4" />,
        TRANSFERENCIA_ENTRADA: <Truck className="h-4 w-4" />,
        REUBICACION: <MapPin className="h-4 w-4" />,
        VACIADO: <AlertCircle className="h-4 w-4" />,
    };
    return icons[tipo] || <History className="h-4 w-4" />;
};

const getTimelineColor = (tipo: string): string => {
    const colors: Record<string, string> = {
        CREACION: 'ring-emerald-500 bg-emerald-50',
        TRANSFERENCIA_SALIDA: 'ring-amber-500 bg-amber-50',
        TRANSFERENCIA_ENTRADA: 'ring-blue-500 bg-blue-50',
        REUBICACION: 'ring-purple-500 bg-purple-50',
        VACIADO: 'ring-red-500 bg-red-50',
    };
    return colors[tipo] || 'ring-gray-500 bg-gray-50';
};

interface LpnTimelineProps {
    historial: LpnTrazabilidadItem[];
}

export function LpnTimeline({ historial }: LpnTimelineProps) {
    if (historial.length === 0) {
        return <p className="py-8 text-center text-zinc-500">No hay movimientos registrados</p>;
    }

    // Ordenar por fecha ascendente (la más antigua primero)
    const historialOrdenado = [...historial].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    return (
        <div className="relative">
            {/* Línea vertical */}
            <div className="absolute left-4 top-0 h-full w-0.5 bg-zinc-200 dark:bg-zinc-800" />

            <div className="space-y-6">
                {historialOrdenado.map((item) => (
                    <div key={item.id} className="relative flex gap-4">
                        {/* Punto en la línea */}
                        <div className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${getTimelineColor(item.tipo_movimiento)} ring-2`}>
                            {getTimelineIcon(item.tipo_movimiento)}
                        </div>

                        {/* Contenido */}
                        <div className="flex-1 rounded-lg border bg-white p-4 dark:bg-zinc-950">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Badge variant="secondary" className="font-normal">
                                    {item.tipo_movimiento.replace(/_/g, ' ')}
                                </Badge>
                                <span className="text-xs text-zinc-500">
                                    {new Date(item.created_at).toLocaleString('es-PE')}
                                </span>
                            </div>

                            <div className="mt-2 space-y-1 text-sm">
                                {item.sucursal_origen && item.sucursal_destino && (
                                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                                        <span>{item.sucursal_origen.nombre}</span>
                                        <ArrowRight className="h-3 w-3" />
                                        <span>{item.sucursal_destino.nombre}</span>
                                    </div>
                                )}

                                {item.transferencia && (
                                    <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                                        <Truck className="h-3 w-3" />
                                        <span>Transferencia: {item.transferencia.codigo_transferencia}</span>
                                    </div>
                                )}

                                {item.estado_anterior && item.estado_nuevo && (
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className="text-zinc-500">Estado:</span>
                                        <span className="text-zinc-400 line-through">{item.estado_anterior}</span>
                                        <ArrowRight className="h-3 w-3 text-zinc-400" />
                                        <span className="font-medium text-emerald-600">{item.estado_nuevo}</span>
                                    </div>
                                )}

                                {item.observaciones && (
                                    <p className="mt-2 text-xs text-zinc-500">{item.observaciones}</p>
                                )}

                                {item.creado_por && (
                                    <div className="mt-2 flex items-center gap-2 text-xs text-zinc-400">
                                        <User className="h-3 w-3" />
                                        <span>{item.creado_por.nombres} {item.creado_por.apellidos || ''}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}