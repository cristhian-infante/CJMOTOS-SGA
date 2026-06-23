import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { useScanner } from '@/hooks/useScanner';

export const useRecepcion = (itemsPendientes: any[], lpnsDisponibles: any[]) => {
    const [step, setStep] = useState<'producto' | 'lpn'>('producto');
    const [selectedItem, setSelectedItem] = useState<any>(null);
    const [selectedLpn, setSelectedLpn] = useState<any>(null);
    const [cantidad, setCantidad] = useState(1);
    const [loading, setLoading] = useState(false);
    const [itemsActualizados, setItemsActualizados] = useState(itemsPendientes);
    const [mostrarCantidad, setMostrarCantidad] = useState(false);
    const [mensajeExito, setMensajeExito] = useState<string | null>(null);
    const [errorModalAbierto, setErrorModalAbierto] = useState(false);
    const [ultimoError, setUltimoError] = useState<string | null>(null);

    const { isScanning, setIsScanning, scanError, setScanError, startScanner, stopScanner, playBeep } = useScanner(handleAutoProcess);

    useEffect(() => {
        setItemsActualizados(itemsPendientes);
    }, [itemsPendientes]);

    useEffect(() => {
        if (mensajeExito) {
            const timer = setTimeout(() => setMensajeExito(null), 2000);
            return () => clearTimeout(timer);
        }
    }, [mensajeExito]);

    async function handleAutoProcess(code: string) {
        if (errorModalAbierto || loading) return;
        const cleanCode = code.trim().toUpperCase();

        if (step === 'producto') {
            const item = itemsActualizados.find((i: any) =>
                i.codigo_sku?.toUpperCase() === cleanCode ||
                i.codigo_barras?.toUpperCase() === cleanCode ||
                i.nro_serie_chasis?.toUpperCase() === cleanCode
            );

            if (!item) {
                playBeep('error');
                mostrarError(`❌ "${cleanCode}" no encontrado`);
                return;
            }

            if (item.cantidad_pendiente <= 0) {
                playBeep('error');
                mostrarError(`❌ ${item.nombre} ya está completo`);
                return;
            }

            playBeep('success');
            setSelectedItem(item);
            setStep('lpn');
            setMensajeExito(`✅ ${item.nombre} detectado. Escanea LPN/CTN`);
            stopScanner();
            setIsScanning(false);
            setTimeout(() => setIsScanning(true), 500);
        }
        else if (step === 'lpn') {
            const lpn = lpnsDisponibles.find((l: any) => l.codigo_lpn.toUpperCase() === cleanCode);

            if (!lpn) {
                playBeep('error');
                mostrarError(`❌ LPN/CTN "${cleanCode}" no encontrado`);
                return;
            }

            if (lpn.estado !== 'VACIO') {
                playBeep('error');
                mostrarError(`❌ ${lpn.codigo_lpn} no disponible (${lpn.estado})`);
                return;
            }

            playBeep('success');
            setSelectedLpn(lpn);
            selectedItem?.es_vehiculo ? await asignarVehiculo(selectedItem.id, lpn.id) : setMostrarCantidad(true);
        }
    }

    const mostrarError = (errorMsg: string) => {
        setUltimoError(errorMsg);
        setErrorModalAbierto(true);
        stopScanner();
        setIsScanning(false);
    };

    const cerrarErrorModal = () => {
        setErrorModalAbierto(false);
        setUltimoError(null);
        setScanError(null);
    };

    const asignarProducto = () => {
        if (!selectedItem || !selectedLpn) return;
        if (cantidad < 1 || cantidad > selectedItem.cantidad_pendiente) {
            mostrarError(`❌ Máximo: ${selectedItem.cantidad_pendiente} unidades`);
            return;
        }

        setLoading(true);
        router.post('/logistica/recepcion/asignar-producto', {
            compra_detalle_id: selectedItem.id,
            producto_id: selectedItem.producto_id,
            lpn_id: selectedLpn.id,
            cantidad,
            lote_id: selectedItem.lote_id,
        }, {
            onSuccess: () => {
                playBeep('success');
                setMensajeExito(`✓ ${cantidad} unidades recepcionadas en ${selectedLpn.codigo_lpn}`);

                const index = lpnsDisponibles.findIndex((l: any) => l.id === selectedLpn.id);
                if (index !== -1) lpnsDisponibles.splice(index, 1);

                const nuevoPendiente = selectedItem.cantidad_pendiente - cantidad;
                if (nuevoPendiente <= 0) {
                    setItemsActualizados(itemsActualizados.filter((i: any) => i.id !== selectedItem.id));
                    limpiarSeleccion();
                } else {
                    setSelectedItem({ ...selectedItem, cantidad_pendiente: nuevoPendiente });
                    setMostrarCantidad(false);
                    setStep('producto');
                    setSelectedLpn(null);
                    setCantidad(1);
                }
                setLoading(false);
                setTimeout(() => setIsScanning(true), 500);
            },
            onError: (errors) => {
                playBeep('error');
                mostrarError(Object.values(errors).join(', '));
                setLoading(false);
            },
        });
    };

    const asignarVehiculo = async (unidadFisicaId: number, lpnId: number) => {
        setLoading(true);
        router.post('/logistica/recepcion/asignar-vehiculo', {
            unidad_fisica_id: unidadFisicaId,
            lpn_id: lpnId,
        }, {
            onSuccess: () => {
                playBeep('success');
                setMensajeExito(`✓ Vehículo recepcionado en ${selectedLpn?.codigo_lpn}`);
                const index = lpnsDisponibles.findIndex((l: any) => l.id === selectedLpn?.id);
                if (index !== -1) lpnsDisponibles.splice(index, 1);
                setItemsActualizados(itemsActualizados.filter((i: any) => i.id !== selectedItem?.id));
                limpiarSeleccion();
                setLoading(false);
                setTimeout(() => setIsScanning(true), 500);
            },
            onError: (errors) => {
                playBeep('error');
                mostrarError(Object.values(errors).join(', '));
                setLoading(false);
            },
        });
    };

    const limpiarSeleccion = () => {
        setSelectedItem(null);
        setSelectedLpn(null);
        setCantidad(1);
        setStep('producto');
        setMostrarCantidad(false);
    };

    const iniciarScanner = () => {
        setScanError(null);
        setErrorModalAbierto(false);
        setUltimoError(null);
        setIsScanning(true);
        setTimeout(() => startScanner(), 300);
    };

    const cancelarScanner = () => {
        stopScanner();
        setIsScanning(false);
        setScanError(null);
    };

    return {
        step,
        selectedItem,
        selectedLpn,
        cantidad,
        setCantidad,
        loading,
        itemsActualizados,
        mostrarCantidad,
        setMostrarCantidad,
        mensajeExito,
        errorModalAbierto,
        ultimoError,
        isScanning,
        scanError,
        productosPendientes: itemsActualizados.filter((i: any) => !i.es_vehiculo).length,
        vehiculosPendientes: itemsActualizados.filter((i: any) => i.es_vehiculo).length,
        totalPendiente: itemsActualizados.reduce((sum: number, item: any) => sum + item.cantidad_pendiente, 0),
        iniciarScanner,
        cancelarScanner,
        cerrarErrorModal,
        asignarProducto,
        mostrarCantidadAbierta: mostrarCantidad,
    };
};