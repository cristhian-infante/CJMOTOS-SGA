export type Usuarios = {
    id: number;
    nombres: string;
    apellidos: string;
}

export type Sucursal = {
    id: number;
    nombre: string;
}

export type Transferencia = {
    id: number;
    codigo_transferencia: string;
}

export type GuiasRemision = {
    id: number;
    transferencia_id: number;
    venta_id: number | null;
    sucursal_origen_id: number;
    sucursal_destino_id: number;
    serie: string;
    numero: string;
    fecha_emision: string;
    fecha_inicio_traslado: string;
    ubigeo_partida: string;
    direccion_partida: string;
    ubigeo_llegada: string;
    direccion_llegada: string;
    motivo_traslado: string;
    modalidad_transporte: string;
    transportista_ruc: string;
    transportista_razon_social: string;
    conductor_dni: string;
    conductor_nombre: string;
    conductor_licencia: string;
    vehiculo_placa: string;
    estado_sunat: string;
    descripcion_sustento: string;
    created_by: number;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    transferencia: Transferencia;
    sucursal_destino: Sucursal;
    creado_por?: Usuarios; // Opcional por si no viene en todos los casos
}