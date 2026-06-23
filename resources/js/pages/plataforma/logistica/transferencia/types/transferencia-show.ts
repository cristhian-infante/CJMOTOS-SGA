export interface TransferenciaShow {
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

    motivo: string;
    tipo_solicitud: "ENVIO" | "SOLICITUD";

    fecha_cargado: string | null;
    fecha_envio: string | null;
    fecha_recepcion: string | null;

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

    sucursal_con_stock: Sucursal;
    sucursal_sin_stock: Sucursal;
    sucursal_solicitante: Sucursal | null;

    solicitante: Usuario | null;
    aprobador: Usuario | null;

    cargado_por: Usuario | null;
    enviado_por: Usuario | null;
    recibido_por: Usuario | null;
    cancelado_por: Usuario | null;

    creado_por: Usuario | null;
    actualizado_por: Usuario | null;
    eliminado_por: Usuario | null;

    detalle_transferencia: DetalleTransferencia[];
}

export interface Usuario {
    id: number;
    nombres: string;
    apellidos: string;
    username: string;
}

export interface Sucursal {
    id: number;
    codigo: string;
    ruc: string;
    nombre: string;
    direccion: string;
    email_contacto: string;
    ciudad: string;
}

export interface DetalleTransferencia {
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

    producto: Producto;

    lote: Lote | null;
    contenedor_lpn: ContenedorLpn | null;

    unidades_fisicas: UnidadFisica[];
}

export interface Producto {
    id: number;
    codigo_sku: string;
    codigo_barras: string;
    nombre: string;
}

export interface Lote {
    id: number;
    numero_lote: string;
}

export interface UnidadFisica {
    id: number;
    nro_serie_chasis: string;
    nro_motor: string;
    color_nombre: string | null;
}

export interface ContenedorLpn {
    id: number;
    codigo_lpn: string;
    contenidos?: ContenidoLpn[];
}

export interface ContenidoLpn {
    id: number;
    contenedor_lpn_id: number;
    producto_id: number;
    lote_id: number | null;
    unidad_fisica_id: number | null;
    cantidad: number;

    producto?: Producto;
    lote?: Lote;
    unidad_fisica?: UnidadFisica;
}