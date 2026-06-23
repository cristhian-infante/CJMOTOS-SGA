// hooks/useRecepcion.ts - Versión corregida
import { useState, useEffect } from 'react';
import { router } from '@inertiajs/react';
import { Producto, Lpn } from '../types';

export const useRecepcion = (itemsPendientes: Producto[], lpnsDisponibles: Lpn[]) => {
    const [step, setStep] = useState(1);
    const [selectedLpn, setSelectedLpn] = useState<Lpn | null>(null);
    const [selectedProducto, setSelectedProducto] = useState<Producto | null>(null);
    const [cantidad, setCantidad] = useState(1);
    const [itemsActualizados, setItemsActualizados] = useState(itemsPendientes);
    const [esVehiculo, setEsVehiculo] = useState(false);
    const [mensajeExito, setMensajeExito] = useState<string | null>(null);
    const [mensajeDebug, setMensajeDebug] = useState<string | null>(null);
    const [lpnsFiltrados, setLpnsFiltrados] = useState<Lpn[]>([]);

    // Datos del formulario
    const [formData, setFormData] = useState({
        compra_detalle_id: '',
        producto_id: '',
        lpn_id: '',
        unidad_fisica_id: '',
        cantidad: 1,
        lote_id: null as number | null,
    });

    // Actualizar items cuando cambien
    useEffect(() => {
        setItemsActualizados(itemsPendientes);
    }, [itemsPendientes]);

    // Limpiar mensajes automáticamente
    useEffect(() => {
        if (mensajeExito) {
            const timer = setTimeout(() => setMensajeExito(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [mensajeExito]);

    useEffect(() => {
        if (mensajeDebug) {
            const timer = setTimeout(() => setMensajeDebug(null), 2000);
            return () => clearTimeout(timer);
        }
    }, [mensajeDebug]);

    // Filtrar LPNs según el tipo de producto
    useEffect(() => {
        if (selectedProducto && step === 2) {
            let filtrados;
            if (esVehiculo) {
                filtrados = lpnsDisponibles.filter(lpn =>
                    lpn.estado === 'VACIO' && !lpn.tiene_vehiculos && lpn.cantidad_productos === 0
                );
            } else {
                filtrados = lpnsDisponibles.filter(lpn =>
                    !lpn.tiene_vehiculos && (lpn.estado === 'CON_STOCK' || lpn.estado === 'VACIO')
                );
            }
            setLpnsFiltrados(filtrados);
        } else {
            setLpnsFiltrados(lpnsDisponibles);
        }
    }, [selectedProducto, step, esVehiculo, lpnsDisponibles]);

    const resetForm = () => {
        setFormData({
            compra_detalle_id: '',
            producto_id: '',
            lpn_id: '',
            unidad_fisica_id: '',
            cantidad: 1,
            lote_id: null,
        });
    };

    const resetStates = () => {
        setSelectedProducto(null);
        setSelectedLpn(null);
        setEsVehiculo(false);
        setStep(1);
        setCantidad(1);
        resetForm();
    };

    const handleStoreVehiculo = (unidadFisicaId: string, lpnId: string, lpnCodigo: string, chasis: string) => {
        router.post('/logistica/recepcion/asignar-vehiculo', {
            unidad_fisica_id: unidadFisicaId,
            lpn_id: lpnId,
        }, {
            onSuccess: () => {
                setMensajeExito(`Vehículo ${chasis} recepcionado en ${lpnCodigo}`);
                setItemsActualizados(itemsActualizados.filter(i => i.id !== parseInt(unidadFisicaId)));
                resetStates();
            },
            onError: (errors) => {
                console.error('Error al asignar vehículo:', errors);
                setMensajeDebug('Error al asignar vehículo');
            },
        });
    };

    const handleStoreProducto = (cantidadAEnviar: number) => {
        const dataToSend = {
            compra_detalle_id: formData.compra_detalle_id,
            producto_id: formData.producto_id,
            lpn_id: formData.lpn_id,
            cantidad: cantidadAEnviar,
            lote_id: formData.lote_id,
        };

        router.post('/logistica/recepcion/asignar-producto', dataToSend, {
            onSuccess: () => {
                setMensajeExito(`${cantidadAEnviar} unidades asignadas correctamente`);

                const nuevaCantidad = selectedProducto!.cantidad_pendiente - cantidadAEnviar;

                if (nuevaCantidad <= 0) {
                    setMensajeExito(`${selectedProducto!.nombre} completado!`);
                    setItemsActualizados(itemsActualizados.filter(i => i.id !== selectedProducto!.id));
                    resetStates();
                } else {
                    setMensajeExito(`${cantidadAEnviar} unidades asignadas. Faltan: ${nuevaCantidad}`);

                    const itemIndex = itemsActualizados.findIndex(i => i.id === selectedProducto!.id);
                    if (itemIndex !== -1) {
                        const newItems = [...itemsActualizados];
                        newItems[itemIndex].cantidad_pendiente = nuevaCantidad;
                        setItemsActualizados(newItems);
                    }

                    setSelectedProducto({
                        ...selectedProducto!,
                        cantidad_pendiente: nuevaCantidad
                    });

                    setStep(2);
                    setSelectedLpn(null);
                    setFormData({ ...formData, lpn_id: '' });
                }
                setCantidad(1);
            },
            onError: (errors) => {
                console.error('Error al asignar producto:', errors);
                setMensajeDebug('Error al asignar producto');
            },
        });
    };

    return {
        // Estados
        step, setStep,
        selectedLpn, setSelectedLpn,
        selectedProducto, setSelectedProducto,
        cantidad, setCantidad,
        itemsActualizados,
        esVehiculo, setEsVehiculo,
        mensajeExito,
        mensajeDebug,
        lpnsFiltrados,
        formData, setFormData,

        // Funciones
        resetStates,
        handleStoreVehiculo,
        handleStoreProducto,
    };
};