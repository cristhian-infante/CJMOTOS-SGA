export interface TransferenciaCarga {
    id: number;
    codigo_transferencia: string;
    sucursal_con_stock: string;
    sucursal_sin_stock: string;
    estado: string;
}

export interface TransferenciaCargaDetalle {
    id: number;
    producto_id: number;
    sku: string;
    producto: string;
    unidad_medida: string;
    cantidad_solicitada: number;
    es_vehiculo: boolean;
    maneja_lote: boolean;

    cantidad_cargada?: number;
}

export interface TransferenciaCargaProps {
    transferencia: TransferenciaCarga;
    detalles: TransferenciaCargaDetalle[];
}

export interface LpnCargado {
    id: string;

    codigo_lpn: string;

    producto_id: number;

    producto: string;

    cantidad: number;
}
