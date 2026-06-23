// components/ImportUnidades/utils/validators.ts
import { MIN_ANIO, getMaxAnio } from '../types';

export interface UnidadValidationResult {
    isValid: boolean;
    errors: Record<string, string>;
}

export const validarUnidad = (
    unidad: Partial<{
        nro_serie_chasis: string;
        nro_motor: string;
        color_nombre: string;
        anio_fabricacion: number;
        anio_modelo: number;
    }>,
    index?: number
): UnidadValidationResult => {
    const errors: Record<string, string> = {};
    const prefix = index !== undefined ? `unidad_${index}_` : '';

    if (!unidad.nro_serie_chasis?.trim()) {
        errors[`${prefix}chasis`] = 'El número de chasis es obligatorio';
    } else if (unidad.nro_serie_chasis.trim().length > 17) {
        errors[`${prefix}chasis`] = 'El número de chasis no puede exceder los 17 caracteres';
    }

    if (!unidad.nro_motor?.trim()) {
        errors[`${prefix}motor`] = 'El número de motor es obligatorio';
    } else if (unidad.nro_motor.trim().length > 17) {
        errors[`${prefix}motor`] = 'El número de motor no puede exceder los 17 caracteres';
    }

    const anioFabricacion = unidad.anio_fabricacion;
    if (anioFabricacion !== undefined) {
        if (anioFabricacion < MIN_ANIO) {
            errors[`${prefix}anio_fabricacion`] = `Año mínimo ${MIN_ANIO}`;
        }
        if (anioFabricacion > getMaxAnio()) {
            errors[`${prefix}anio_fabricacion`] = `Año máximo ${getMaxAnio()}`;
        }
    }

    const anioModelo = unidad.anio_modelo;
    if (anioModelo !== undefined) {
        if (anioModelo < MIN_ANIO) {
            errors[`${prefix}anio_modelo`] = `Año mínimo ${MIN_ANIO}`;
        }
        if (anioModelo > getMaxAnio()) {
            errors[`${prefix}anio_modelo`] = `Año máximo ${getMaxAnio()}`;
        }
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

export const validarChasisUnico = (
    chasis: string,
    unidadesExistentes: Array<{ nro_serie_chasis: string }>,
    idActual?: string
): boolean => {
    return !unidadesExistentes.some(u =>
        u.nro_serie_chasis === chasis && u.nro_serie_chasis !== idActual
    );
};

export const validarMotorUnico = (
    motor: string,
    unidadesExistentes: Array<{ nro_motor: string }>,
    idActual?: string
): boolean => {
    return !unidadesExistentes.some(u =>
        u.nro_motor === motor && u.nro_motor !== idActual
    );
};