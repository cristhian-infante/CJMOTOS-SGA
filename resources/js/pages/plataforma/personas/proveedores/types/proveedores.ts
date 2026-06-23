export interface Proveedor {
    id: number;
    slug: string;
    ruc: string;
    razon_social: string;
    nombre_comercial: string;
    correo: string;
    telefono: string;
    whatsapp: string;
    direccion: string;
    web: string;
    tipo_persona: string;
    representante_legal: string;
    codigo_contribuyente: string;
    contacto_nombre: string;
    pais_origen: string;
    codigo_aduanero: string;
    numero_partida_arancelaria: string;
    incoterm: string;
    puerto_embarque: string;
    puerto_llegada: string;
    tiempo_entrega_dias: number;
    es_importador_directo: boolean;
    moneda_contrato: string;
    ajuste_tipo_cambio: boolean;
    plazo_credito_dias: number;
    descuento_volumen_porcentaje: string;
    condicion_pago: string;
    banco: string;
    numero_cuenta: string;
    tipo_cuenta: string;
    cci: string;
    es_fabricante: boolean;
    es_distribuidor: boolean;
    stock_minimo_compra: number;
    politica_devolucion_dias: number;
    certificacion_calidad: boolean;
    fecha_ultima_auditoria_calidad: string;
    fecha_certificacion_iso: string;
    esta_activo: boolean;
    observaciones: string;
    marcas_suministradas_ids: number[];
    categorias_suministradas_ids: number[];
    sucursales_cobertura_ids: number[];
    clasificacion: string;
    created_by: number;
    updated_by: number | null;
    deleted_by: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    creado_por: {
        id: number;
        nombre: string;
        username: string;
    } | null;
    actualizado_por: {
        id: number;
        nombre: string;
        username: string;
    } | null;
    eliminado_por: {
        id: number;
        nombre: string;
        username: string;
    } | null;
}

export interface Marca {
    id: number;
    nombre: string;
    descripcion?: string | null;
    logo?: string | null;
    esta_activo: boolean;
}

export interface Categoria {
    id: number;
    nombre: string;
    descripcion?: string | null;
    esta_activo: boolean;
}

export interface Sucursal {
    id: number;
    nombre: string;
    direccion?: string | null;
    esta_activo: boolean;
}