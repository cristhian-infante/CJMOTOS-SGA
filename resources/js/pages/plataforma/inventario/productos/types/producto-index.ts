export interface Categoria {
    id: number;
    nombre: string;
}

export interface Marca {
    id: number;
    nombre: string;
}

export interface UsuarioAuditoria {
    id: number;
    nombres: string;
    apellidos: string;
    username: string;
}

export interface Producto {
    id: number;
    codigo_sku: string;
    codigo_barras: string | null;
    nombre: string;
    slug: string;
    descripcion_corta: string | null;
    descripcion_detallada: string | null;
    categoria_id: number;
    marca_id: number | null;
    porcentaje_igv: string;
    unidad_medida: string;
    stock_minimo_alerta: number;
    es_vehiculo: boolean;
    maneja_lote: boolean;
    imagen_principal: string | null;
    esta_activo: boolean;
    created_at: string;
    updated_at: string;
    cantidad_vehiculos: number;
    cantidad_repuestos_total: number | string;
    stock_actual: number;
    categoria: Categoria | null;
    marca: Marca | null;
    creado_por: UsuarioAuditoria | null;
    actualizado_por: UsuarioAuditoria | null;
}