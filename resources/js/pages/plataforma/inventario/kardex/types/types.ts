export interface KardexMovimiento {
    id: number;
    producto_id: number;
    producto_nombre: string;
    sucursal_id: number;
    sucursal_nombre: string;
    lote_id: number | null;
    lote_numero: string | null;
    unidad_fisica_id: number | null;
    vin: string | null;
    costo_unitario: number;
    precio_operacion: number;
    tipo_movimiento: 'ENTRADA_COMPRA' | 'SALIDA_VENTA' | 'TRANSFERENCIA_ENTRADA' | 'TRANSFERENCIA_SALIDA' | 'AJUSTE_INVENTARIO' | 'DEVOLUCION_CLIENTE' | 'DEVOLUCION_PROVEEDOR';
    cantidad: number;
    stock_anterior: number;
    stock_nuevo: number;
    fecha_movimiento: string;
    documento_tipo: string;
    documento_numero: number;
    usuario: string;
}

export interface KardexFilters {
    producto_id: string;
    sucursal_id: string;
    fecha_desde: Date | null;
    fecha_hasta: Date | null;
    page: number;
    per_page: number;
}

export interface Producto {
    id: number;
    nombre: string;
    sku: string;
}

export interface Sucursal {
    id: number;
    nombre: string;
}