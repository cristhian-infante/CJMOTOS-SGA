// components/ImportUnidades/types.ts
export interface Unidad {
    nro_serie_chasis: string;
    nro_motor: string;
    color_nombre: string;
    anio_fabricacion: number;
    anio_modelo: number;
}

export interface ProductoData {
    id: number;
    producto_id: number;
    nombre: string;
    sku: string;
    cantidad_pedida: number;
    unidades: Unidad[];
}

export interface ProductoVehiculo {
    id: number;
    producto_id: number;
    producto: {
        id: number;
        nombre: string;
        codigo_sku: string
    };
    cantidad_pedida: number;
    cantidad_recibida?: number;
    precio_unitario: string;
}

export interface ImportUnidadesProps {
    compraId: number;
    compraNumero: string;
    vehiculos: ProductoVehiculo[];
}

export const MIN_ANIO = 1980;

export const getMaxAnio = (): number => new Date().getFullYear() + 1;
export const getCurrentYear = (): number => new Date().getFullYear();