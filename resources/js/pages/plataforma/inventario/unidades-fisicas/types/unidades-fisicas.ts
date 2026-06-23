export interface UnidadesFisicas {
    id: number;
    compra_id: number;
    producto_id: number;
    lote_id: number;
    nro_serie_chasis: string;
    nro_motor: string;
    color_nombre: string;
    anio_fabricacion: string | null;
    anio_modelo: string | null;
    estado_stock: string;
    motivo_cancelacion_id: number | null;
    comentario_cancelacion: string | null;
    created_by: number;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    // Relaciones
    producto: Producto;
    lote: Lote;
    lpn_contenidos: LpnContenido[];
    orden_compra: OrdenCompra;
    creado_por: User;
    actualizado_por?: User;
    eliminado_por?: User;
    motivo_cancelacion: MotivoCancelacion | null;
}

interface Producto {
    id: number;
    codigo_sku: string;
    codigo_barras?: string;
    nombre: string;
    slug: string;
    descripcion_corta: string;
    descripcion_detallada: string;
    marca: Marca;
    categoria: Categoria;
}

interface Marca {
    id: number;
    nombre: string;
    descripcion: string;
    esta_activo: boolean;
    logo: string;
}

interface Categoria {
    id: number;
    nombre: string;
    descripcion: string;
    esta_activo: boolean;
}

interface Lote {
    id: number;
    producto_id: number;
    compra_id: string | number;
    numero_lote: string;
    precio_compra_unitario: string;
    precio_venta_publico: number;
    precio_mayorista: number;
    moneda: string;
    tipo_cambio?: string | null;
    fecha_fabricacion: string;
    fecha_vencimiento: string | null;
    created_by: number;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

interface LpnContenido {
    id: number;
    contenedor_lpn_id?: number;
    unidad_fisica_id: number;
    cantidad: number;
    created_by: number;
    updated_by: number;
    deleted_at: string | null;
    created_at: string;
    updated_at: string;
    contenedor_lpn: ContenedorLpn;
}

interface ContenedorLpn {
    id: number;
    codigo_lpn: string;
    sucursal_id: number;
    estado: string;
    tipo_lpn: string;
    created_at: string;
    updated_at: string;
    sucursal: Sucursal;
}

interface Sucursal {
    id: number;
    codigo: string;
    nombre: string;
    direccion: string;
    telefono: string;
    email_contacto?: string;
    ciudad?: string;
    esta_activo: boolean;
    es_principal: boolean;
    created_at: string;
    updated_at: string;
}

interface OrdenCompra {
    id: number;
    numero_orden: string;
    proveedor_id: number;
    sucursal_destino_id: number;
    estado: string;
    estado_pago: string;
    fecha_compra: string;
    fecha_llegada_real: string;
    observaciones: string | null;
    sucursal_destino: Sucursal;
    created_by: number;
    created_at: string;
}

interface User {
    id: number;
    nombres?: string;
    apellidos?: string;
    email: string;
    username?: string;
}

interface MotivoCancelacion {
    id: number;
    motivo: string;
    descripcion: string;
    tipo: string;
}