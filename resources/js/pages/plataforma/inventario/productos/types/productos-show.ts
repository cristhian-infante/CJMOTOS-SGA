// productos-show.ts
export interface ProductoShow {
    id: number;
    codigo_sku: string;
    codigo_barras: string | null;
    nombre: string;
    slug: string;
    descripcion_corta: string | null;
    descripcion_detallada: string | null;
    porcentaje_igv: string;
    unidad_medida: string;
    stock_minimo_alerta: number;
    es_vehiculo: boolean;
    maneja_lote: boolean;
    imagen_principal: string | null;
    imagen_url?: string;
    esta_activo: boolean;
    created_at: string;
    updated_at: string;
    categoria: { id: number; nombre: string } | null;
    marca: { id: number; nombre: string } | null;
    especificaciones?: Record<string, any> | null;
    creado_por: { username: string } | null;
    actualizado_por: { username: string } | null;
}

export interface ProductoResumen {
    stock_total: number;
    total_sucursales_con_stock: number;
    total_unidades_registradas: number;
}

export interface SucursalStock {
    id: number;
    nombre: string;
    stock: number;
}

export interface UnidadDetalle {
    id: number;
    chasis?: string;
    motor?: string;
    color?: string;
    lpn?: string;
    ubicacion?: string;
    sucursal_id?: number;
    sucursal_nombre?: string;
    cantidad?: number;
    lote?: string;
}