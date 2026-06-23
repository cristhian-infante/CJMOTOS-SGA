// utils.ts
import { DetalleCompraShow, CompraDetalle, EstadoCompra } from '../types/compras';

export const formatCurrency = (value: string | number): string => {
    return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: 'PEN'
    }).format(Number(value));
};

export const formatDate = (dateString: string | null): string => {
    if (!dateString) return 'No registrada';
    return new Date(dateString).toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export const formatDateOnly = (dateString: string | null): string => {
    if (!dateString) return 'No registrada';
    return new Date(dateString).toLocaleDateString('es-PE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

// Mapeo de estados a clases CSS
export const getEstadoBadgeClass = (estado: EstadoCompra): string => {
    const styles: Record<EstadoCompra, string> = {
        pendiente: 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
        confirmado: 'bg-sky-100 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-800',
        en_transito: 'bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800',
        en_recepcion: 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800',
        recibido_parcial: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800',
        recibido: 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800',
        cancelado: 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800',
    };
    return styles[estado] || styles.pendiente;
};

// Texto legible para el estado
export const getEstadoDisplay = (estado: EstadoCompra): string => {
    const map: Record<EstadoCompra, string> = {
        pendiente: 'Pendiente',
        confirmado: 'Confirmado',
        en_transito: 'En Tránsito',
        en_recepcion: 'En Recepción',
        recibido_parcial: 'Recepción Parcial',
        recibido: 'Recepción Completa',
        cancelado: 'Cancelado',
    };
    return map[estado];
};

// ✅ CORREGIDO - Estados que tienen recepción finalizada
export const ESTADOS_RECEPCION_FINALIZADA: EstadoCompra[] = [
    'recibido',
    'recibido_parcial'
];

// ✅ CORREGIDO - Estados activos (no cancelados)
export const ESTADOS_ACTIVOS: EstadoCompra[] = [
    'pendiente',
    'confirmado',
    'en_transito',
    'en_recepcion',
    'recibido_parcial',
    'recibido'
];

// Estados que permiten modificación
export const ESTADOS_EDITABLES: EstadoCompra[] = [
    'pendiente',
    'confirmado'
];

// ✅ CORREGIDO - Estados que activan la validación de discrepancias
export const ESTADOS_VALIDACION_RECEPCION: EstadoCompra[] = [
    'recibido_parcial',
    'recibido'
];

export const getLineasCompra = (detalle: DetalleCompraShow): CompraDetalle[] => {
    return detalle.compra_detalles || [];
};

// Obtener cantidad recibida real
export const getCantidadRecibidaReal = (detalle: DetalleCompraShow, productoId: number): number => {
    const detalleCompra = detalle.compra_detalles?.find(d => d.producto_id === productoId);
    return detalleCompra?.cantidad_recibida || 0;
};

// Unidades en tránsito (importadas pero no recibidas físicamente)
export const getCantidadEnTransito = (detalle: DetalleCompraShow, productoId: number): number => {
    return (detalle.unidades_fisicas || []).filter(u => u.producto_id === productoId && u.estado_stock === 'en_transito').length;
};

// Unidades defectuosas (recibidas pero con problemas)
export const getCantidadDefectuosa = (detalle: DetalleCompraShow, productoId: number): number => {
    return (detalle.unidades_fisicas || []).filter(u => u.producto_id === productoId && u.estado_stock === 'defectuoso').length;
};

// Unidades disponibles (recibidas correctamente)
export const getCantidadDisponible = (detalle: DetalleCompraShow, productoId: number): number => {
    return (detalle.unidades_fisicas || []).filter(u => u.producto_id === productoId && u.estado_stock === 'disponible').length;
};

// Verificar si la recepción está completa
export const isRecepcionCompleta = (detalle: DetalleCompraShow): boolean => {
    const lineas = getLineasCompra(detalle);
    if (lineas.length === 0) return false;

    return lineas.every(item => {
        const recibido = getCantidadRecibidaReal(detalle, item.producto_id);
        return recibido === Number(item.cantidad_pedida);
    });
};

// Verificar si hay recepción parcial
export const hasRecepcionParcial = (detalle: DetalleCompraShow): boolean => {
    const lineas = getLineasCompra(detalle);
    if (lineas.length === 0) return false;

    const tieneAlgunRecibido = lineas.some(item =>
        getCantidadRecibidaReal(detalle, item.producto_id) > 0
    );
    const tieneCompleto = isRecepcionCompleta(detalle);

    return tieneAlgunRecibido && !tieneCompleto;
};