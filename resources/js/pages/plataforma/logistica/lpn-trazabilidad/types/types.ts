export interface LpnTrazabilidadItem {
    id: number;
    contenedor_lpn_id: number;
    sucursal_origen_id: number | null;
    sucursal_destino_id: number | null;
    transferencia_id: number | null;
    tipo_movimiento: 'CREACION' | 'TRANSFERENCIA_SALIDA' | 'TRANSFERENCIA_ENTRADA' | 'REUBICACION' | 'VACIADO' | 'ASIGNACION_UBICACION' | 'DESPACHO';
    estado_anterior: string | null;
    estado_nuevo: string | null;
    observaciones: string | null;
    created_at: string;
    created_by: number | null;

    // Relaciones
    contenedor_lpn: {
        id: number;
        codigo_lpn: string;
        estado: string;
        tipo_lpn: string;
        sucursal: {
            id: number;
            nombre: string;
        };
        ubicacion: {
            id: number;
            codigo_barras: string;
        } | null;
    };
    sucursal_origen: { id: number; nombre: string } | null;
    sucursal_destino: { id: number; nombre: string } | null;
    transferencia: { id: number; codigo_transferencia: string } | null;
    creado_por: { id: number; nombres: string; apellidos: string } | null;
}

export interface UnidadEnLpn {
    id: number;
    cantidad: number;
    producto: {
        id: number;
        nombre: string;
        marca: { nombre: string };
    };
    unidad_fisica: {
        id: number;
        nro_serie_chasis: string;
        nro_motor: string;
        color_nombre: string;
    } | null;
    lote: { numero_lote: string } | null;
}