export interface ProductoContenido {
    producto_id: number;
    producto_nombre: string;
    producto_codigo_sku: string;
    cantidad: number;
    lote_id?: number;
    lote_numero?: string;
    unidad_fisica_id?: number;
    unidad_fisica_serie?: string;
}

export interface LpnInfo {
    id: number;
    codigo_lpn: string;
    sucursal_id: number;
    sucursal_nombre: string;
    ubicacion_id: number | null;
    ubicacion_codigo: string;
    ubicacion_actual: { id: number; codigo_barras: string } | null;
    estado: string;
    tipo_lpn: string;
    contenido: ProductoContenido[];
}

export interface DivisionItem {
    producto_id: number;
    cantidad: number;
    producto_nombre: string;
    max_cantidad: number;
    lote_id?: number;
    unidad_fisica_id?: number;
}

export interface DivisionFormData {
    lpn_origen_id: number | null;
    lpn_destino_id: number | null;
    divisiones: {
        producto_id: number;
        cantidad: number;
        lote_id?: number;
        unidad_fisica_id?: number;
    }[];
}