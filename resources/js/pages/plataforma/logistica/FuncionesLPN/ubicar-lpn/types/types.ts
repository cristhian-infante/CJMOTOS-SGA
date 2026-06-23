export interface Ubicacion {
    id: number;
    codigo_barras: string;
    pasillo: string;
    rack: string;
    nivel: number;
    estado: 'LIBRE' | 'OCUPADO' | 'RESERVADO' | 'BLOQUEADO';
    tipo_almacenamiento: string;
    sucursal_id?: number;
}

export interface LpnInfo {
    id: number;
    codigo_lpn: string;
    sucursal_id: number;
    sucursal_nombre: string;
    ubicacion_id: number | null;
    ubicacion_codigo: string;
    ubicacion_actual: {
        id: number;
        codigo_barras: string;
    } | null;
    estado: string;
    tipo_lpn: string;
    contenido: any[];
}

export interface UbicarLpnProps {
    lpn?: LpnInfo | null;
    ubicaciones: Ubicacion[];
}