// types/index.ts
export interface Producto {
    id: number;
    producto_id: number;
    nombre: string;
    codigo_sku?: string;
    codigo_barras?: string;
    nro_serie_chasis?: string;
    cantidad_pendiente: number;
    cantidad_recibida?: number;
    cantidad_recepcionada?: number;
    lote_id: number | null;
    lote_numero?: string;
    es_vehiculo: boolean;
    tipo?: string;
}

export interface Lpn {
    id: number;
    codigo_lpn: string;
    estado: 'VACIO' | 'CON_STOCK' | 'EN_TRANSITO' | 'DESPACHADO' | 'RECIBIDO';
    tipo_lpn: 'LPN' | 'CTN';
    tiene_vehiculos: boolean;
    cantidad_productos: number;
}

export interface Compra {
    id: number;
    numero_orden: string;
    sucursal_destino?: any;
    proveedor?: any;
}

export interface RecepcionProps {
    compra: Compra;
    itemsPendientes: Producto[];
    lpnsDisponibles: Lpn[];
}