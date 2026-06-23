// ============================================
// TIPOS PRINCIPALES
// ============================================

export interface UnidadesRecibidasProps {
    compra: Compra;
    vehiculos: Vehiculo[];
    productosGenerales: ProductoGeneral[];
    lpnsDisponibles: LpnDisponible[];
    ubicaciones: Ubicacion[];
    stats: Stats;
}

// ============================================
// COMPRA
// ============================================

export interface Compra {
    id: number;
    numero_orden: string;
    tipo_compra: string;
    proveedor_id: number;
    sucursal_destino_id: number;
    incoterm: string | null;
    lugar_incoterm: string | null;
    nro_dua: string | null;
    nro_bl: string | null;
    moneda: string;
    tipo_cambio: string;
    impuestos: string;
    gastos_envio: string;
    seguro: string;
    gastos_aduana: string;
    total: string;
    estado: 'pendiente' | 'aprobado' | 'recibido' | 'cancelado';
    estado_pago: 'pendiente' | 'pagado' | 'parcial';
    fecha_compra: string;
    fecha_llegada_estimada: string;
    fecha_llegada_real: string;
    metodo_pago_id: number | null;
    observaciones: string;
    created_by: number;
    updated_by: number;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    proveedor: Proveedor;
    sucursal_destino: SucursalDestino;
    detalles_compra: DetalleCompra[];
    unidades_fisicas: UnidadFisica[];
}

// ============================================
// RELACIONES DE COMPRA
// ============================================

export interface Proveedor {
    id: number;
    razon_social: string;
    ruc: string;
}

export interface SucursalDestino {
    id: number;
    nombre: string;
}

export interface DetalleCompra {
    id: number;
    compra_id: number;
    producto_id: number;
    cantidad_pedida: number;
    cantidad_recibida: number;
    precio_unitario: number;
    descuento: string;
    subtotal: string;
    created_by: number;
    updated_by: number;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    producto: Producto;
    lote?: Lote | null;
}

// ============================================
// PRODUCTO
// ============================================

export interface Producto {
    id: number;
    codigo_sku: string;
    codigo_barras: string;
    nombre: string;
    slug: string;
    descripcion_corta: string;
    descripcion_detallada: string;
    categoria_id: number;
    marca_id: number;
    porcentaje_igv: string;
    unidad_medida: string;
    stock_minimo_alerta: number;
    es_vehiculo: 0 | 1;
    maneja_lote: 0 | 1;
    imagen_principal: string;
    esta_activo: 0 | 1;
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    empaquetado: boolean;
}

// ============================================
// UNIDAD FÍSICA (VEHÍCULO BASE)
// ============================================

export interface UnidadFisica {
    id: number;
    compra_id: number;
    producto_id: number;
    lote_id: number;
    nro_serie_chasis: string;
    nro_motor: string;
    color_nombre: string;
    anio_fabricacion: number | null;
    anio_modelo: number | null;
    estado_stock: 'disponible' | 'vendido' | 'reservado';
    created_by: number;
    updated_by: number;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    lote: Lote | null;
    producto: Producto;

}

// ============================================
// VEHÍCULO (EXTIENDE UNIDAD FÍSICA CON CAMPOS ADICIONALES)
// ============================================

export interface Vehiculo extends UnidadFisica {
    empaquetado: boolean;
    lpn_codigo: string | null;
    lpn_id: number | null;
}

// ============================================
// LOTE
// ============================================

export interface Lote {
    id: number;
    numero_lote: string;
}

// ============================================
// PRODUCTO GENERAL (NO VEHÍCULO)
// ============================================

export interface ProductoGeneral {
    id: number;
    producto_id: number;
    producto_nombre: string;
    codigo_sku: string;
    codigo_barras: string;
    lote_id: number | null;
    lote_numero: string;
    cantidad_pedida: number;
    cantidad_recibida: number;
    cantidad_empaquetada: number;
    empaquetado: boolean;
    cantidad_pendiente: number;
    precio_unitario: number;
    subtotal: string;
    lpn_codigo: string | null;
}

// ============================================
// LPN (CONTENEDOR)
// ============================================

export interface LpnDisponible {
    id: number;
    codigo_lpn: string;
    estado: 'VACIO' | 'CON_STOCK' | 'LLENO';
    tipo_lpn: string;
    contenidos: LpnContenido[];
}

export interface LpnContenido {
    producto_id: number;
    producto_nombre: string;
    cantidad: number;
    unidad_fisica_id: number | null;
}

// ============================================
// UBICACIÓN
// ============================================

export interface Ubicacion {
    id: number;
    codigo_barras: string;
    pasillo: string;
    rack: string;
    nivel: string;
    estado: 'LIBRE' | 'OCUPADA' | 'MANTENIMIENTO';
}

// ============================================
// ESTADÍSTICAS
// ============================================

export interface Stats {
    total_vehiculos: number;
    total_vehiculos_recibidos: number;
    total_vehiculos_defectuosos: number;
    vehiculos_empaquetados: number;
    total_productos: number;
    total_productos_empaquetados: number;
    total_productos_items: number;
}