import { useState, useEffect } from 'react';
import { router, usePage } from '@inertiajs/react';
import { KardexFilters, Producto, Sucursal } from '../types/types';

interface PageProps {
    kardex: {
        data: any[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    productos: Producto[];
    sucursales: Sucursal[];
    filters: Partial<KardexFilters>;
}

export function useKardexFilters() {
    const { props } = usePage<PageProps>();
    const [isLoading, setIsLoading] = useState(false);

    const [filters, setFilters] = useState<KardexFilters>({
        producto_id: props.filters?.producto_id || '',
        sucursal_id: props.filters?.sucursal_id || '',
        fecha_desde: props.filters?.fecha_desde ? new Date(props.filters.fecha_desde) : null,
        fecha_hasta: props.filters?.fecha_hasta ? new Date(props.filters.fecha_hasta) : null,
        page: 1,
        per_page: 15,
    });

    const setFilter = (key: keyof KardexFilters, value: any) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const applyFilters = () => {
        setIsLoading(true);
        router.get(
            route('kardex.index'),
            {
                producto_id: filters.producto_id,
                sucursal_id: filters.sucursal_id,
                fecha_desde: filters.fecha_desde?.toISOString().split('T')[0],
                fecha_hasta: filters.fecha_hasta?.toISOString().split('T')[0],
                page: 1,
                per_page: filters.per_page,
            },
            {
                preserveState: true,
                preserveScroll: true,
                onFinish: () => setIsLoading(false),
            }
        );
    };

    const resetFilters = () => {
        setFilters({
            producto_id: '',
            sucursal_id: '',
            fecha_desde: null,
            fecha_hasta: null,
            page: 1,
            per_page: 15,
        });

        router.get(route('kardex.index'), {}, {
            preserveState: true,
            onFinish: () => setIsLoading(false),
        });
    };

    // ✅ CORREGIDO - Usar window.open para descargar archivos
    const exportToExcel = () => {
        const url = route('kardex.export', {
            producto_id: filters.producto_id,
            sucursal_id: filters.sucursal_id,
            fecha_desde: filters.fecha_desde?.toISOString().split('T')[0],
            fecha_hasta: filters.fecha_hasta?.toISOString().split('T')[0],
        });

        // Abrir en nueva pestaña para descargar
        window.open(url, '_blank');
    };

    // ✅ CORREGIDO - También usar window.open
    const printKardex = () => {
        const url = route('kardex.print', {
            producto_id: filters.producto_id,
            sucursal_id: filters.sucursal_id,
            fecha_desde: filters.fecha_desde?.toISOString().split('T')[0],
            fecha_hasta: filters.fecha_hasta?.toISOString().split('T')[0],
        });
        window.open(url, '_blank');
    };

    return {
        filters,
        kardexData: props.kardex,
        productos: props.productos,
        sucursales: props.sucursales,
        isLoading,
        setFilter,
        applyFilters,
        resetFilters,
        exportToExcel,
        printKardex,
    };
}