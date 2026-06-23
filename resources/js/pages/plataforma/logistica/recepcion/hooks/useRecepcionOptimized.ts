// hooks/useRecepcionOptimized.ts
import { useState, useCallback, useMemo } from 'react';
import { router } from '@inertiajs/react';

export const useRecepcionOptimized = ({
    itemsPendientes,
    vehiculosPendientes,
    lpnsDisponibles,
    compraId,
    onSuccess
}: any) => {
    const [step, setStep] = useState<'scan' | 'select_lpn' | 'cantidad' | 'confirm'>('scan');
    const [scannedItem, setScannedItem] = useState<any>(null);
    const [selectedLpn, setSelectedLpn] = useState<any>(null);
    const [cantidad, setCantidad] = useState(1);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Buscar producto por código
    const buscarProducto = useCallback((codigo: string) => {
        const producto = itemsPendientes?.find(
            (p: any) => p.codigo_sku === codigo || p.codigo_barras === codigo
        );
        if (producto) {
            setScannedItem({ ...producto, tipo: 'producto' });
            setCantidad(1);
            setStep('select_lpn');
            setError('');
            return true;
        }
        return false;
    }, [itemsPendientes]);

    // Buscar vehículo por VIN
    const buscarVehiculo = useCallback((codigo: string) => {
        const vehiculo = vehiculosPendientes?.find(
            (v: any) => v.nro_serie_chasis === codigo
        );
        if (vehiculo) {
            setScannedItem({ ...vehiculo, tipo: 'vehiculo' });
            setStep('select_lpn');
            setError('');
            return true;
        }
        return false;
    }, [vehiculosPendientes]);

    // Buscar LPN
    const buscarLpn = useCallback((codigo: string) => {
        const lpn = lpnsDisponibles?.find((l: any) => l.codigo_lpn === codigo);
        if (!lpn) {
            setError('LPN no disponible');
            return false;
        }

        // Validaciones según tipo
        if (scannedItem?.tipo === 'vehiculo' && lpn.estado !== 'VACIO') {
            setError('Los vehículos solo pueden asignarse a LPN vacíos');
            return false;
        }
        if (scannedItem?.tipo === 'producto' && lpn.tiene_vehiculos) {
            setError('No puedes mezclar productos con vehículos');
            return false;
        }

        setSelectedLpn(lpn);
        setError('');

        if (scannedItem?.tipo === 'producto') {
            setStep('cantidad');
        } else {
            setStep('confirm');
        }
        return true;
    }, [lpnsDisponibles, scannedItem]);

    // Confirmar asignación
    const confirmarAsignacion = useCallback(() => {
        if (!scannedItem || !selectedLpn) return;

        setIsSubmitting(true);

        const endpoint = scannedItem.tipo === 'producto'
            ? '/logistica/recepcion/asignar-producto'
            : '/logistica/recepcion/asignar-vehiculo';

        const data = scannedItem.tipo === 'producto'
            ? {
                compra_detalle_id: scannedItem.detalle_id,
                producto_id: scannedItem.producto_id,
                lpn_id: selectedLpn.id,
                cantidad: cantidad,
                lote_id: scannedItem.lote_id,
            }
            : {
                unidad_fisica_id: scannedItem.id,
                lpn_id: selectedLpn.id,
            };

        router.post(endpoint, data, {
            preserveScroll: true,
            onSuccess: () => {
                setIsSubmitting(false);
                onSuccess?.();
                // Resetear flujo
                setStep('scan');
                setScannedItem(null);
                setSelectedLpn(null);
                setCantidad(1);
                setError('');
            },
            onError: (errors) => {
                setIsSubmitting(false);
                setError(Object.values(errors).join(', '));
            }
        });
    }, [scannedItem, selectedLpn, cantidad, onSuccess]);

    // Resetear todo
    const reset = useCallback(() => {
        setStep('scan');
        setScannedItem(null);
        setSelectedLpn(null);
        setCantidad(1);
        setError('');
        setIsSubmitting(false);
    }, []);

    // LPNs filtrados según el tipo de item
    const lpnsFiltrados = useMemo(() => {
        if (!scannedItem) return [];

        return lpnsDisponibles?.filter((lpn: any) => {
            if (scannedItem.tipo === 'vehiculo') {
                return lpn.estado === 'VACIO';
            }
            return !lpn.tiene_vehiculos;
        }) ?? [];
    }, [lpnsDisponibles, scannedItem]);

    return {
        step,
        scannedItem,
        selectedLpn,
        cantidad,
        error,
        isSubmitting,
        lpnsFiltrados,
        setCantidad,
        setSelectedLpn,
        setStep,
        buscarProducto,
        buscarVehiculo,
        buscarLpn,
        confirmarAsignacion,
        reset
    };
};