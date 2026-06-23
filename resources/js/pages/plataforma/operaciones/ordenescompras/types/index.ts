// ============================================
// TYPES BASICOS
// ============================================
export type TipoCompra = 'local' | 'internacional';
export type Moneda = 'PEN' | 'USD' | 'EUR' | 'GTQ' | 'CNY';
export type Incoterm = 'FOB' | 'CIF' | 'EXW' | 'FCA' | 'CPT';
export type EstadoCompra = 'pendiente' | 'confirmado' | 'en_transito' | 'en_recepcion' | 'recibido_parcial' | 'recibido' | 'cancelado';
export type EstadoPago = 'pendiente' | 'parcial' | 'pagado';
export type EstadoStock = 'pendiente' | 'en_transito' | 'en_recepcion' | 'disponible' | 'defectuoso' | 'faltante' | 'separado' | 'vendido' | 'cancelado';
export type TipoDocumento = 'DNI' | 'RUC' | 'CE' | 'PASAPORTE';

// ============================================
// INTERFACES PRINCIPALES
// ============================================
export interface OrdenCompra {
    id: number,
    numero_orden: string,
    tipo_compra: TipoCompra,
    proveedor_id: number,
    sucursal_destino_id: number,
    incoterm: string,
    lugar_incoterm: string,
    nro_dua: string,
    nro_bl: string,
    moneda: Moneda,
    tipo_cambio: string,
    impuestos: string,
    gastos_envio: string,
    seguro: string,
    gastos_aduana: string,
    total: string,
    estado: string,
    estado_pago: string,
    fecha_compra: Date,
    fecha_llegada_estimada: Date,
    fecha_llegada_real: Date,
    metodo_pago_id: number,
    observaciones: string,
    motivo_cancelacion_id: {
        id: number,
        nombre: string,
        tipo: string,
        requiere_comentario: boolean,
        orden: number
    },
    created_by: number,
    updated_by: number | null,
    deleted_by: number | null,
    created_at: Date,
    updated_at: Date,
    deleted_at: Date | null,
    proveedor: Proveedores,
    sucursal_destino: Sucursales,
    creado_por: {
        id: number,
        nombres: string,
        username: string
    },
    actualizado_por: {
        id: number,
        nombres: string,
        username: string
    },
    detalles_compra: {
        id: number,
        compra_id: number,
        producto_id: number,
        cantidad_pedida: number,
        precio_unitario: string,
        subtotal: string,
        producto?: {
            id: number,
            codigo_sku: string,
            codigo_barras: string,
            nombre: string,
            es_vehiculo: 0 | 1
        }
    }[]
}

export interface Proveedores {
    id: number;
    ruc?: string;
    razon_social: string;
    nombre_comercial?: string;
    contacto_nombre?: string;
    correo?: string;
    telefono?: string;
    whatsapp?: string;
    direccion?: string;
    web?: string;
}

export interface Sucursales {
    id: number;
    codigo?: string;
    ruc?: string;
    nombre: string;
    direccion?: string;
    telefono?: string;
    email_contacto?: string;
    ciudad?: string;
    esta_activo?: boolean;
    es_principal?: boolean;
}

export interface Usuario {
    id: number;
    nombres: string;
    apellidos: string;
    username: string;
}

export interface Producto {
    id: number;
    codigo_sku: string;
    codigo_barras: string;
    nombre: string;
    es_vehiculo: number;
}

export interface CompraDetalle {
    id: number;
    compra_id: number;
    producto_id: number;
    cantidad_pedida: number;
    cantidad_recibida: number;
    precio_unitario: number;
    descuento?: number;
    subtotal: string;
    producto?: Producto;
}

export interface UnidadFisica {
    id: number;
    compra_id: number;
    producto_id: number;
    lote_id: number;
    nro_serie_chasis: string;
    nro_motor?: string;
    color_nombre?: string;
    anio_fabricacion?: number;
    anio_modelo?: number;
    estado_stock: EstadoStock;
}

export interface Pago {
    id: number;
    compra_id: number;
    monto: string;
    fecha_pago: string;
    numero_transaccion?: string;
    documento_referencia?: string;
}

export interface Lote {
    id: number;
    producto_id: number;
    compra_id: number;
    numero_lote: string;
    precio_compra_unitario: string;
    precio_venta_publico: string;
    precio_mayorista?: string | null;
    moneda: Moneda;
    tipo_cambio?: string | null;
    fecha_fabricacion?: string | null;
    fecha_vencimiento?: string | null;
}

export interface MetodoPago {
    id: number;
    nombre: string;
    instrucciones?: string;
    esta_activo?: boolean;
}

export interface MotivoCancelacion {
    id: number;
    motivo: string;
    tipo: 'perdida' | 'liberacion';
    requiere_comentario: boolean;
}

export interface DetalleCompraProductos {
    id: number;
    numero_orden: string;
    tipo_compra: TipoCompra;
    proveedor_id: number;
    sucursal_destino_id: number;
    incoterm?: Incoterm | null;
    lugar_incoterm?: string | null;
    nro_dua?: string | null;
    nro_bl?: string | null;
    moneda: Moneda;
    tipo_cambio: string;
    impuestos: string;
    gastos_envio: string;
    seguro: string;
    gastos_aduana: string;
    total: string;
    estado: EstadoCompra;
    estado_pago: EstadoPago;
    fecha_compra: string;
    fecha_llegada_estimada: string;
    fecha_llegada_real?: string | null;
    metodo_pago_id: number;
    observaciones?: string | null;
    created_by: number;
    created_at: string;
    updated_at: string;
    deleted_at?: string | null;
    proveedor: Proveedores;
    sucursal_destino: Sucursales;
    creado_por: Usuario;
    actualizado_por?: Usuario | null;
    compra_detalles: CompraDetalle[];
    unidades_fisicas: UnidadFisica[];
    metodo_pago: MetodoPago;
    pagos: Pago[];
    lotes?: Lote[];
}

// ============================================
// TIPOS PARA EL FORMULARIO (NUEVOS)
// ============================================
export interface DetalleFormulario {
    id: string;
    producto_id: number;
    producto_nombre: string;
    producto_codigo_sku: string;
    cantidad_pedida: number;
    precio_unitario: number;
    subtotal: number;
}

export interface OrdenCompraFormData {
    tipo_compra: TipoCompra;
    proveedor_id: number | null;
    sucursal_destino_id: number | null;
    fecha_compra: string;
    fecha_llegada_estimada: string;
    incoterm: Incoterm;
    lugar_incoterm: string;
    nro_bl: string;
    nro_dua: string;
    moneda: Moneda;
    tipo_cambio: string;
    impuestos: number;
    gastos_envio: number;
    seguro: number;
    gastos_aduana: number;
    metodo_pago_id: number | null;
    observaciones: string;
    subtotal: number;
    total: number;
}

export interface FormErrors {
    [key: string]: string;
}

export type TabId = 'general' | 'products' | 'finance' | 'logistics';

export interface OrdenCompraFormProps {
    proveedores: Proveedores[];
    sucursales: Sucursales[];
    productos: Producto[];
    metodosPago?: MetodoPago[];
    ordenCompra?: OrdenCompra;
    motivosCancelacion?: MotivoCancelacion[];
}