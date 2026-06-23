export interface ProductoExtraccion {
    producto_id: number;
    producto_nombre: string;
    producto_codigo_sku: string;
    cantidad_disponible: number;
    cantidad_a_extraer: number;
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
    contenido: ProductoExtraccion[];
}

export interface Ubicacion {
    id: number;
    codigo_barras: string;
    pasillo: string;
    rack: string;
    nivel: number;
    estado: string;
    tipo_almacenamiento: string;
    sucursal_id: number;
}

export interface ExtraccionItem {
    producto_id: number;
    cantidad: number;
    lote_id?: number;
    unidad_fisica_id?: number;
}

export interface ExtraccionFormData {
    lpn_origen_id: number | null;
    lpn_destino_id: number | null;
    extracciones: ExtraccionItem[];
}