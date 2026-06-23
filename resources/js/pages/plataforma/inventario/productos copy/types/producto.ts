// ==========================================
// ENUMS / LITERAL TYPES (Basados en tu BD)
// ==========================================
export type UnidadMedida = 'unidad' | 'par' | 'set' | 'caja' | 'litro' | 'galon';

export type TipoVehiculo = 'Pistera' | 'Chacra / Todo Terreno' | 'Scooter' | 'Cruiser' | 'Cuatrimoto (ATV)' | 'UTV' | 'Carguero';
export type CicloMotor = '2 Tiempos (2T)' | '4 Tiempos (4T)';
export type TipoMotor = 'Monocilíndrico' | 'Bicilíndrico' | 'Tricilíndrico' | 'Tetracilíndrico' | 'V-Twin';
export type NroValvulas = '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10';
export type Alimentacion = 'Carburador' | 'Inyección Electrónica (EFI)';
export type SistemaRefrigeracion = 'Aire' | 'Líquida' | 'Aceite' | 'Aire asistido por ventilador';
export type SistemaEncendido = 'Eléctrico' | 'Patada' | 'Ambos';
export type TipoTransmision = 'Mecánica' | 'Automática (CVT)' | 'Semiautomática';
export type TransmisionFinal = 'Cadena' | 'Cardán (Eje)' | 'Correa';
export type TipoTraccion = '2WD (4x2)' | '4WD (4x4)' | '4WD con Bloqueo de Diferencial';
export type TipoClutch = 'Húmedo' | 'Seco' | 'Anti-rebote' | 'Automático Centrífugo';
export type TipoChasis = 'Tipo viga' | 'Tipo tubular' | 'Cuna de acero';
export type SuspensionDelantera = 'Horquilla Telescópica' | 'Horquilla Invertida' | 'Doble brazo en A (Independiente)';
export type SuspensionTrasera = 'Monoamortiguador' | 'Doble Amortiguador' | 'Brazo oscilante con doble amortiguador';
export type FrenoTipo = 'Tambor' | 'Disco Hidráulico' | 'Disco Ventilado' | 'Doble Disco Hidráulico';
export type TecnologiaFrenado = 'ABS Dual Channel' | 'ABS Single Channel' | 'CBS' | 'Ninguno';
export type NormaEmisiones = 'Euro 3' | 'Euro 4' | 'Euro 5' | 'EPA';
export type PosicionManejo = 'Agresiva' | 'Ergonómica' | 'Touring' | 'Trabajo / Utilitaria';
export type TipoIluminacion = 'Halógeno' | 'LED' | 'Mixto';
export type TipoTablero = 'Analógico' | 'Digital' | 'Mixto' | 'Pantalla TFT / LCD';
export type Moneda = 'PEN' | 'USD' | 'CNY' | 'EUR';

export type EstadoStockUnidad = 'disponible' | 'vendido' | 'separado' | 'transito';

// ==========================================
// INTERFACES DE MODELOS AUXILIARES
// ==========================================
export interface User {
    id: number;
    nombres?: string;
    username?: string;
    email?: string;
}

export interface Categoria {
    id: number;
    nombre: string;
    descripcion: string | null;
    esta_activo: boolean;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export interface Marca {
    id: number;
    nombre: string;
    descripcion: string | null;
    logo: string | null;
    esta_activo: boolean;
}

export interface Sucursal {
    id: number;
    codigo: string;
    ruc: string | null;
    nombre: string;
    direccion: string;
    telefono: string | null;
    email_contacto: string | null;
    ciudad: string;
    esta_activo: boolean;
    es_principal: boolean;
}

// ==========================================
// COMPRA DETALLE (para saber cuánto ingresó por lote)
// ==========================================
export interface CompraDetalle {
    id: number;
    compra_id: number;
    producto_id: number;
    lote_id: number;
    cantidad_pedida: number;
    cantidad_recibida: number;
    precio_unitario: number;
    subtotal: string;
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

// ==========================================
// INTERFACES PRINCIPALES DE TU SISTEMA
// ==========================================

export interface Lote {
    id: number;
    producto_id: number;
    compra_id: number | null;
    numero_lote: string;
    precio_compra_unitario: string;
    precio_venta_publico: string;
    precio_mayorista: string | null;
    moneda: Moneda;
    tipo_cambio: string | null;
    fecha_fabricacion: string | null;
    fecha_vencimiento: string | null;
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    // Campos calculados (vienen del backend)
    cantidad_comprada?: string | number;
    cantidad_vendida?: number;
    stock_actual?: number;
    stock_reservado?: number;
    stock_en_transito?: number;
    porcentaje_vendido?: number;
    esta_completamente_vendido?: boolean;
    cantidad_unidades?: number;
    compra_detalles?: CompraDetalle[];
    venta_detalles?: any[];
}

export interface UnidadFisica {
    id: number;
    producto_id: number;
    lote_id: number;
    ubicacion_id: number;
    ubicacion?: {
        id: number;
        sucursal_id: number;
        sucursal?: {
            id: number;
            nombre: string;
        };
    };
    nro_serie_chasis: string;
    nro_motor: string | null;
    color_nombre: string | null;
    anio_fabricacion: number | null;
    ano_modelo: number | null;
    estado_stock: EstadoStockUnidad;
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export interface ProductoEspecificaciones {
    id: number;
    producto_id: number;
    tipo_vehiculo: TipoVehiculo | null;
    cilindraje: string | null;
    ciclo_motor: CicloMotor | null;
    tipo_motor: TipoMotor | null;
    nro_valvulas: NroValvulas | null;
    potencia_maxima: string | null;
    torque_maximo: string | null;
    alimentacion: Alimentacion | null;
    sistema_refrigeracion: SistemaRefrigeracion | null;
    sistema_encendido: SistemaEncendido | null;
    tipo_transmision: TipoTransmision | null;
    transmision_detalle: string | null;
    transmision_final: TransmisionFinal | null;
    tipo_traccion: TipoTraccion | null;
    tipo_clutch: TipoClutch | null;
    tipo_chasis: TipoChasis | null;
    suspension_delantera: SuspensionDelantera | null;
    suspension_trasera: SuspensionTrasera | null;
    freno_delantero_tipo: FrenoTipo | null;
    freno_trasero_tipo: FrenoTipo | null;
    tecnologia_frenado: TecnologiaFrenado | null;
    medida_neumatico_delantero: string | null;
    medida_neumatico_trasero: string | null;
    tipo_rin: string | null;
    peso_seco_kg: string | null;
    capacidad_tanque_galones: string | null;
    capacidad_carga_kg: string | null;
    dimensiones_largo_ancho_alto: string | null;
    distancia_suelo_mm: string | null;
    anio_fabricacion_modelo: string | null;
    norma_emisiones: NormaEmisiones | null;
    posicion_manejo: PosicionManejo | null;
    tipo_iluminacion: TipoIluminacion | null;
    tipo_tablero: TipoTablero | null;
    extras_equipamiento: string | null;
    material_construccion: string | null;
    nro_parte_fabricante: string | null;
    modelos_compatibles: string | null;
    origen_pais: string | null;
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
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
    marca_id: number;
    porcentaje_igv: string;
    unidad_medida: UnidadMedida;
    stock_minimo_alerta: number;
    es_vehiculo: boolean | number;
    maneja_lote: boolean | number;
    imagen_principal: string | null;
    esta_activo: boolean | number;
    created_by: number | null;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;

    // Campos calculados (vienen del backend - Index)
    cantidad_vehiculos: number;
    cantidad_lotes: number;
    cantidad_repuestos_total: string;
    stock_general: number;
    total_ingresado: number;

    // Campos calculados (vienen del backend - Show)
    precio_compra_actual: number;
    precio_venta_actual: number;
    precio_compra_formateado?: string;
    precio_venta_formateado?: string;
    margen_ganancia?: number;
    margen_porcentaje?: number;

    // Campos para tooltip de inventario
    stocks_otras_sucursales?: {
        sucursal_id?: number;
        sucursal_nombre: string;
        stock: number;
    }[];
    stock_en_sucursal_actual?: number;
    sucursal_actual_id?: number | null;
    sucursal_actual_nombre?: string;
    puede_ver_todo?: boolean;

    // Relaciones
    categoria: Categoria;
    marca?: Marca;
    especificaciones: ProductoEspecificaciones | null;
    unidades_fisicas: UnidadFisica[];
    lotes: Lote[];

    // Auditoría
    creado_por: Pick<User, 'id' | 'nombres' | 'username'> | null;
    actualizado_por: Pick<User, 'id' | 'nombres' | 'username'> | null;
    eliminado_por: Pick<User, 'id' | 'nombres' | 'username'> | null;
}


// ==========================================
// RESUMEN POR LOTE (para reportes)
// ==========================================

export interface ResumenLote {
    id: number;
    numero_lote: string;
    producto_nombre: string;
    producto_codigo: string;
    precio_compra: number;
    precio_venta: number;
    cantidad_comprada: number;
    cantidad_vendida: number;
    stock_restante: number;
    porcentaje_vendido: number;
    esta_completamente_vendido: boolean;
}