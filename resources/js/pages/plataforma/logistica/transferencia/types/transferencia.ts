// resources/js/types/transferencia.ts

export interface TransferenciasPageProps {
    transferencia: Transferencia[];
    user_sucursal_id: number;
    can_view_all: boolean;
}

export interface Transferencia {
    id: number;
    codigo_transferencia: string;

    sucursal_con_stock_id: number;
    sucursal_sin_stock_id: number;
    sucursal_solicitante_id: number | null;

    estado: string;
    motivo: string;
    tipo_solicitud: 'ENVIO' | 'SOLICITUD';

    fecha_cargado: string | null;
    fecha_envio: string | null;
    fecha_recepcion: string | null;

    fecha_solicitud: string | null;
    fecha_aprobacion: string | null;
    fecha_requerida: string | null;

    solicitado_por: number | null;
    aprobado_por: number | null;
    cargado_por: number | null;
    enviado_por: number | null;
    recibido_por: number | null;

    motivo_rechazo: string | null;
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

    detalle_transferencia: DetalleTransferencia[];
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

export interface Usuario {
    id: number;
    nombres: string;
    apellidos: string;
    username: string;
}

export interface DetalleTransferencia {
    id: number;
    transferencia_id: number;

    contenedor_lpn_id: number | null;
    producto_id: number;
    lote_id: number | null;
    unidad_fisica_id: number | null;

    cantidad: number;

    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;

    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    producto: Producto;
    lote: Lote | null;
    unidad_fisica: UnidadFisica | null;
    contenedor_lpn: ContenedorLpn | null;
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
}

export interface ContenedorLpn {
    id: number;
    codigo_lpn: string;
}