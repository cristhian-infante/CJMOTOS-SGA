export interface RecepcionTransferencia {
    id: number;
    codigo_transferencia: string;

    sucursal_con_stock_id: number;
    sucursal_sin_stock_id: number;
    sucursal_solicitante_id: number | null;

    estado:
    | "pendiente"
    | "aprobado"
    | "en_picking"
    | "cargado"
    | "en_ruta"
    | "en_recepcion"
    | "recibido"
    | "cancelado";

    fecha_cargado: string | null;
    fecha_envio: string | null;
    fecha_recepcion: string | null;

    motivo: string;
    tipo_solicitud: "ENVIO" | "SOLICITUD";

    solicitado_por: number | null;
    aprobado_por: number | null;
    rechazado_por: number | null;
    cargado_por: number | null;
    enviado_por: number | null;
    recibido_por: number | null;
    cancelado_por: number | null;

    fecha_cancelacion: string | null;
    fecha_solicitud: string | null;
    fecha_aprobacion: string | null;
    fecha_rechazo: string | null;
    fecha_requerida: string | null;

    motivo_rechazo: string | null;
    motivo_cancelacion: string | null;
    observaciones: string | null;

    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    detalle_transferencia: RecepcionDetalleTransferencia[];

    sucursal_con_stock: RecepcionSucursal;
    sucursal_sin_stock: RecepcionSucursal;
}

export interface RecepcionDetalleTransferencia {
    id: number;
    transferencia_id: number;

    contenedor_lpn_id: number | null;
    producto_id: number;
    lote_id: number | null;
    unidad_fisica_id: number | null;

    cantidad: number;
    cantidad_recibida: number;

    observaciones_recepcion: string | null;
    costo_unitario: string;

    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    producto: RecepcionProducto;

    lote: RecepcionLote | null;

    contenedor_lpn: RecepcionContenedorLpn | null;

    unidades_fisicas: RecepcionUnidadFisica[];
}

export interface RecepcionProducto {
    id: number;

    codigo_sku: string;
    codigo_barras: string;

    nombre: string;
    slug: string;

    descripcion_corta: string | null;
    descripcion_detallada: string | null;

    categoria_id: number;
    marca_id: number;

    porcentaje_igv: string;
    unidad_medida: string;

    stock_minimo_alerta: number;

    es_vehiculo: number;
    maneja_lote: number;

    imagen_principal: string | null;

    esta_activo: number;

    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export interface RecepcionUnidadFisica {
    id: number;

    nro_serie_chasis: string;
    nro_motor: string;

    color_nombre: string | null;

    selected?: boolean;
}

export interface RecepcionLote {
    id: number;

    producto_id: number;
    compra_id: number;

    numero_lote: string;

    precio_compra_unitario: string;
    precio_venta_publico: string;
    precio_mayorista: string;

    moneda: string;

    fecha_fabricacion: string | null;
    fecha_vencimiento: string | null;
}

export interface RecepcionContenedorLpn {
    id: number;

    codigo_lpn: string;

    sucursal_id: number;
    ubicacion_id: number;

    estado: string;
    tipo_lpn: string;

    contenidos: RecepcionContenidoLpn[];
}

export interface RecepcionContenidoLpn {
    id: number;

    contenedor_lpn_id: number;
    producto_id: number;

    lote_id: number | null;
    unidad_fisica_id: number | null;

    cantidad: number;

    unidad_fisica: RecepcionUnidadFisica | null;
}

export interface RecepcionSucursal {
    id: number;

    codigo: string;
    ruc: string;

    nombre: string;
    direccion: string;

    telefono: string;
    email_contacto: string;

    ciudad: string;
    ubigeo: string;

    esta_activo: boolean;
    es_principal: boolean;

    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}