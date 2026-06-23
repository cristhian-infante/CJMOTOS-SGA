export interface GuiaRemisionForm {
    serie: string;
    fecha_emision: Date | string;
    fecha_inicio_traslado: Date | string;
    motivo_traslado: string;
    modalidad_transporte: string;
    transportista_ruc: string;
    transportista_razon_social: string;
    conductor_dni: string;
    conductor_nombre: string;
    conductor_licencia: string;
    vehiculo_placa: string;
    observaciones: string;
}