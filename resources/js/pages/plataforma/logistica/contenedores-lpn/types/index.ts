export interface LPNs_CTNs {
    id: number;
    codigo_lpn: string;
    ubicacion_id: string | null;
    estado: string;
    tipo_lpn: string;
    created_by: string;
    updated_by: string;
    deleted_by: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    sucursal: {
        id: number;
        codigo: string;
        nombre: string;
        direccion: string;
        telefono: string;
        email_contacto: string;
        ciudad: string;
        esta_activo: boolean;
    }
    creado_por: {
        nombres: string;
        apellidos: string;
        username: string;
    }
    ubicacion: {
        codigo_barras: string;
    }
}

export interface LPN_Detalle {
    id: number;
    codigo_lpn: string;
    sucursal_id: string;
    ubicacion_id: string;
    estado: string;
    tipo_lpn: string;
    created_by: string;
    updated_by: string;
    deleted_by: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    sucursal: {
        id: number;
        codigo: string;
        nombre: string;
        direccion: string;
        telefono: string;
        email_contacto: string;
        ciudad: string;
        esta_activo: boolean;
    }
    ubicacion: {
        codigo_barras: string;
    }
    creado_por: {
        nombres: string;
        apellidos: string;
        username: string;
    }
    contenidos: {
        id: number;
        codigo_lpn: string;
        producto_id: number;
        compra_detalle_id: number;
        lote_id: number;
        unidad_fisica_id: number;
        cantidad: number;
        created_by: number;
        updated_by: number;
        deleted_by: string | null;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
        producto: {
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
            es_vehiculo: number;
            maneja_lote: number;
            imagen_principal: string;
            esta_activo: number;
            created_by: number;
            updated_by: number;
            deleted_by: string | null;
            created_at: string;
            updated_at: string;
            deleted_at: string | null;
        }
        unidad_fisica: {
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
            created_by: number;
            updated_by: number;
            deleted_by: string | null;
            created_at: string;
            updated_at: string;
            deleted_at: string | null;
        }
    }[]
}
