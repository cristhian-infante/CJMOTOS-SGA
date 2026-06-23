// components/ImportUnidades/hooks/useUnidadesImport.ts
import { useState, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { Unidad, ProductoData, ProductoVehiculo } from '../types';
import { validarChasisUnico, validarMotorUnico } from '../utils/validators';

export const useUnidadesImport = (vehiculos: ProductoVehiculo[]) => {
    const [productosData, setProductosData] = useState<ProductoData[]>(() => {
        if (!vehiculos || vehiculos.length === 0) return [];
        return vehiculos.map(v => ({
            id: v.id,
            producto_id: v.producto_id,
            nombre: v.producto?.nombre || 'Producto',
            sku: v.producto?.codigo_sku || '',
            cantidad_pedida: v.cantidad_pedida || 0,
            unidades: []
        }));
    });

    const totalPedido = useMemo(() =>
        productosData.reduce((sum, p) => sum + p.cantidad_pedida, 0),
        [productosData]
    );

    const totalRegistrado = useMemo(() =>
        productosData.reduce((sum, p) => sum + p.unidades.length, 0),
        [productosData]
    );

    const progreso = totalPedido > 0 ? (totalRegistrado / totalPedido) * 100 : 0;
    const isComplete = progreso === 100;

    const agregarUnidad = useCallback((productoId: number, unidad: Unidad) => {
        setProductosData(prev => prev.map(p => {
            if (p.producto_id !== productoId) return p;

            if (p.unidades.length >= p.cantidad_pedida) {
                toast.error(`Máximo ${p.cantidad_pedida} unidades para ${p.nombre}`);
                return p;
            }

            if (!validarChasisUnico(unidad.nro_serie_chasis, p.unidades)) {
                toast.error('El número de chasis ya existe');
                return p;
            }

            if (!validarMotorUnico(unidad.nro_motor, p.unidades)) {
                toast.error('El número de motor ya existe');
                return p;
            }

            toast.success(`Unidad agregada a ${p.nombre}`);
            return { ...p, unidades: [...p.unidades, unidad] };
        }));
    }, []);

    const actualizarUnidad = useCallback((productoId: number, index: number, unidad: Unidad) => {
        setProductosData(prev => prev.map(p => {
            if (p.producto_id !== productoId) return p;

            const unidadActual = p.unidades[index];
            if (!unidadActual) return p;

            // Validar unicidad solo si cambió el chasis
            if (unidadActual.nro_serie_chasis !== unidad.nro_serie_chasis) {
                if (!validarChasisUnico(unidad.nro_serie_chasis, p.unidades, unidadActual.nro_serie_chasis)) {
                    toast.error('El número de chasis ya existe');
                    return p;
                }
            }

            // Validar unicidad solo si cambió el motor
            if (unidadActual.nro_motor !== unidad.nro_motor) {
                if (!validarMotorUnico(unidad.nro_motor, p.unidades, unidadActual.nro_motor)) {
                    toast.error('El número de motor ya existe');
                    return p;
                }
            }

            const nuevasUnidades = [...p.unidades];
            nuevasUnidades[index] = unidad;
            toast.success('Unidad actualizada');
            return { ...p, unidades: nuevasUnidades };
        }));
    }, []);

    const eliminarUnidad = useCallback((productoId: number, index: number) => {
        setProductosData(prev => prev.map(p => {
            if (p.producto_id !== productoId) return p;
            const nuevas = p.unidades.filter((_, i) => i !== index);
            toast.info('Unidad eliminada');
            return { ...p, unidades: nuevas };
        }));
    }, []);

    const importarDesdeExcel = useCallback((unidades: any[]) => {
        setProductosData(prev => {
            const nuevos = [...prev];
            unidades.forEach(unidad => {
                const idx = nuevos.findIndex(p => p.producto_id === unidad.producto_id);
                if (idx !== -1 && nuevos[idx].unidades.length < nuevos[idx].cantidad_pedida) {
                    if (!nuevos[idx].unidades.some(u => u.nro_serie_chasis === unidad.nro_serie_chasis)) {
                        nuevos[idx].unidades.push({
                            nro_serie_chasis: unidad.nro_serie_chasis,
                            nro_motor: unidad.nro_motor,
                            color_nombre: unidad.color_nombre || 'No especificado',
                            anio_fabricacion: unidad.anio_fabricacion || new Date().getFullYear(),
                            anio_modelo: unidad.anio_modelo || new Date().getFullYear(),
                        });
                    }
                }
            });
            return nuevos;
        });
        toast.success(`${unidades.length} unidades importadas desde el archivo`);
    }, []);

    const obtenerUnidadesParaGuardar = useCallback(() => {
        return productosData.flatMap(p =>
            p.unidades.map(u => ({
                producto_id: p.producto_id,
                nro_serie_chasis: u.nro_serie_chasis,
                nro_motor: u.nro_motor,
                color_nombre: u.color_nombre,
                anio_fabricacion: u.anio_fabricacion,
                anio_modelo: u.anio_modelo,
            }))
        );
    }, [productosData]);

    const reiniciar = useCallback(() => {
        setProductosData(prev => prev.map(p => ({ ...p, unidades: [] })));
    }, []);

    return {
        productosData,
        totalPedido,
        totalRegistrado,
        progreso,
        isComplete,
        agregarUnidad,
        actualizarUnidad,
        eliminarUnidad,
        importarDesdeExcel,
        obtenerUnidadesParaGuardar,
        reiniciar,
    };
};