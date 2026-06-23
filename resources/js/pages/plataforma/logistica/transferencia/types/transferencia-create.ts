export interface Sucursal {
    id: number;
    nombre: string;
    ciudad: string;
}

export interface Producto {
    id: number;
    codigo_sku: string;
    nombre: string;
    unidad_medida: string;

    // futuro
    maneja_lote?: boolean;
    es_vehiculo?: boolean;
}

export interface ProductoSeleccionado {
    id: string;

    producto_id: number;

    producto_nombre: string;

    producto_sku: string;

    producto_unidad: string;

    cantidad: number;

    lote_id: number | null;

    unidad_fisica_id: number | null;
}

export interface TransferenciaCreateForm {
    tipo_solicitud: "ENVIO" | "SOLICITUD";

    sucursal_con_stock_id: number | null;

    sucursal_sin_stock_id: number | null;

    sucursal_solicitante_id: number | null;

    motivo: string;

    observaciones: string;

    fecha_requerida: string | null;

    detalles: TransferenciaDetalleCreate[];
}

export interface TransferenciaDetalleCreate {
    producto_id: number;

    lote_id: number | null;

    unidad_fisica_id: number | null;

    contenedor_lpn_id: number | null;

    cantidad: number;
}