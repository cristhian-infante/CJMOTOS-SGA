import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { ExtraccionItem, ExtraccionFormData, LpnInfo, Ubicacion, ProductoExtraccion } from '../types/types';

export function useExtraerLPN() {
    const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState<Ubicacion | null>(null);
    const [lpnOrigen, setLpnOrigen] = useState<LpnInfo | null>(null);
    const [lpnDestino, setLpnDestino] = useState<LpnInfo | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [cargandoLpns, setCargandoLpns] = useState(false);
    const [lpnsEnUbicacion, setLpnsEnUbicacion] = useState<LpnInfo[]>([]);
    const [modoExtraccion, setModoExtraccion] = useState<'total' | 'parcial' | null>(null);

    const { data, setData, post, processing, reset } = useForm<ExtraccionFormData>({
        lpn_origen_id: null,
        lpn_destino_id: null,
        extracciones: [],
    });

    const fetchLpnInfo = async (codigo: string): Promise<LpnInfo> => {
        const response = await fetch(`/api/logistica/lpn/info/${encodeURIComponent(codigo)}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Error al obtener información del LPN');
        }

        return result.data;
    };

    const fetchUbicacionInfo = async (codigo: string): Promise<Ubicacion> => {
        const response = await fetch(`/api/logistica/ubicacion/info/${encodeURIComponent(codigo)}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Código de ubicación no válido');
        }

        return result.data;
    };

    const fetchLpnsPorUbicacion = async (ubicacionId: number): Promise<LpnInfo[]> => {
        const response = await fetch(`/api/logistica/ubicacion/${ubicacionId}/lpns`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Error al cargar LPNs');
        }

        return result.data;
    };

    const validarLpnOrigen = (lpn: LpnInfo): void => {
        if (lpn.estado !== 'CON_STOCK') {
            throw new Error(`El LPN está en estado "${lpn.estado}" y no se puede extraer contenido`);
        }

        if (lpn.contenido.length === 0) {
            throw new Error('El LPN no contiene productos para extraer');
        }
    };

    const validarLpnDestino = (lpn: LpnInfo): void => {
        if (lpn.estado !== 'VACIO' && lpn.contenido.length > 0) {
            throw new Error('El LPN destino debe estar vacío para recibir productos');
        }
    };

    const escanearUbicacion = async (codigo: string): Promise<void> => {
        setLoading(true);
        setError(null);
        setLpnOrigen(null);
        setLpnDestino(null);
        setLpnsEnUbicacion([]);
        setModoExtraccion(null);

        try {
            const ubicacion = await fetchUbicacionInfo(codigo);
            setUbicacionSeleccionada(ubicacion);

            const lpns = await fetchLpnsPorUbicacion(ubicacion.id);
            setLpnsEnUbicacion(lpns);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar la ubicación');
        } finally {
            setLoading(false);
        }
    };

    const escanearLpnOrigen = async (codigo: string, sucursalUsuarioId: number): Promise<void> => {
        setLoading(true);
        setError(null);
        setSuccess(null);
        setLpnDestino(null);
        setModoExtraccion(null);

        try {
            const lpn = await fetchLpnInfo(codigo);
            validarLpnOrigen(lpn);

            // Validar sucursal
            if (lpn.sucursal_id !== sucursalUsuarioId) {
                throw new Error(`El LPN pertenece a la sucursal "${lpn.sucursal_nombre}". Solo puedes extraer de tu sucursal actual.`);
            }

            setLpnOrigen(lpn);
            setData('lpn_origen_id', lpn.id);

            const extraccionesIniciales = lpn.contenido.map((item: ProductoExtraccion) => ({
                producto_id: item.producto_id,
                cantidad: 0,
                lote_id: item.lote_id,
                unidad_fisica_id: item.unidad_fisica_id,
            }));
            setData('extracciones', extraccionesIniciales);

            // Si el LPN tiene ubicación, cargarla también
            if (lpn.ubicacion_actual) {
                try {
                    const ubicacion = await fetchUbicacionInfo(lpn.ubicacion_actual.codigo_barras);
                    setUbicacionSeleccionada(ubicacion);
                } catch (err) {
                    // No es crítico si no se carga la ubicación
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar el LPN');
        } finally {
            setLoading(false);
        }
    };

    const escanearLpnDestino = async (codigo: string, sucursalUsuarioId: number): Promise<void> => {
        setLoading(true);
        setError(null);

        try {
            const lpn = await fetchLpnInfo(codigo);
            validarLpnDestino(lpn);

            if (lpn.sucursal_id !== sucursalUsuarioId) {
                throw new Error(`El LPN destino pertenece a la sucursal "${lpn.sucursal_nombre}". Debe ser de la misma sucursal.`);
            }

            setLpnDestino(lpn);
            setData('lpn_destino_id', lpn.id);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar el LPN destino');
        } finally {
            setLoading(false);
        }
    };

    const seleccionarLpnDeUbicacion = async (lpn: LpnInfo): Promise<void> => {
        setLpnOrigen(lpn);
        setData('lpn_origen_id', lpn.id);

        const extraccionesIniciales = lpn.contenido.map((item: ProductoExtraccion) => ({
            producto_id: item.producto_id,
            cantidad: 0,
            lote_id: item.lote_id,
            unidad_fisica_id: item.unidad_fisica_id,
        }));
        setData('extracciones', extraccionesIniciales);
        setModoExtraccion(null);
        setLpnDestino(null);
        setData('lpn_destino_id', null);
        setError(null);
    };

    const actualizarCantidad = (productoId: number, cantidad: number, maxCantidad: number): void => {
        const cantidadValida = Math.min(Math.max(0, cantidad), maxCantidad);

        const nuevasExtracciones = data.extracciones.map(ext =>
            ext.producto_id === productoId
                ? { ...ext, cantidad: cantidadValida }
                : ext
        );

        setData('extracciones', nuevasExtracciones);

        // Determinar modo de extracción automáticamente
        const cantidadTotal = nuevasExtracciones.reduce((sum, e) => sum + e.cantidad, 0);
        const cantidadTotalDisponible = lpnOrigen?.contenido.reduce((sum, p) => sum + p.cantidad_disponible, 0) || 0;

        if (cantidadTotal === 0) {
            setModoExtraccion(null);
        } else if (cantidadTotal === cantidadTotalDisponible) {
            setModoExtraccion('total');
        } else {
            setModoExtraccion('parcial');
        }
    };

    const seleccionarTodos = (): void => {
        if (!lpnOrigen) return;

        const nuevasExtracciones = data.extracciones.map(ext => {
            const producto = lpnOrigen.contenido.find(p => p.producto_id === ext.producto_id);
            return {
                ...ext,
                cantidad: producto?.cantidad_disponible || 0,
            };
        });

        setData('extracciones', nuevasExtracciones);
        setModoExtraccion('total');
    };

    const limpiarSeleccion = (): void => {
        const nuevasExtracciones = data.extracciones.map(ext => ({ ...ext, cantidad: 0 }));
        setData('extracciones', nuevasExtracciones);
        setModoExtraccion(null);
        setLpnDestino(null);
        setData('lpn_destino_id', null);
    };

    const resetearTodo = (): void => {
        setUbicacionSeleccionada(null);
        setLpnOrigen(null);
        setLpnDestino(null);
        setLpnsEnUbicacion([]);
        setModoExtraccion(null);
        setError(null);
        setSuccess(null);
        setData('lpn_origen_id', null);
        setData('lpn_destino_id', null);
        setData('extracciones', []);
        reset();
    };

    const cantidadTotalExtraer = data.extracciones.reduce((sum, e) => sum + e.cantidad, 0);
    const cantidadTotalDisponible = lpnOrigen?.contenido.reduce((sum, p) => sum + p.cantidad_disponible, 0) || 0;
    const esExtraccionTotal = cantidadTotalExtraer === cantidadTotalDisponible && cantidadTotalExtraer > 0;
    const tieneExtraccionesValidas = data.extracciones.some(e => e.cantidad > 0);

    const enviarExtraccion = (e: React.FormEvent, onSuccess?: () => void): void => {
        e.preventDefault();

        if (!data.lpn_origen_id) {
            setError('Debe seleccionar un LPN origen');
            return;
        }

        if (!tieneExtraccionesValidas) {
            setError('Debe seleccionar al menos un producto para extraer');
            return;
        }

        const esExtraccionTotalLocal = cantidadTotalExtraer === cantidadTotalDisponible;

        if (!esExtraccionTotalLocal && !data.lpn_destino_id) {
            setError('Para extracción parcial, debe escanear un LPN destino vacío');
            return;
        }

        post(route('funciones-lpn.lpn.extraer'), {
            preserveScroll: true,
            onSuccess: (response: any) => {
                const mensaje = response.props.flash?.success || 'Extracción realizada correctamente';
                setSuccess(mensaje);
                resetearTodo();
                onSuccess?.();
                setTimeout(() => setSuccess(null), 5000);
            },
            onError: (errors) => {
                const errorMsg = Object.values(errors).join(', ');
                setError(errorMsg);
            },
        });
    };

    return {
        // Estado
        ubicacionSeleccionada,
        lpnOrigen,
        lpnDestino,
        loading,
        error,
        success,
        cargandoLpns,
        lpnsEnUbicacion,
        modoExtraccion,
        processing,
        data,
        // Cantidades
        cantidadTotalExtraer,
        cantidadTotalDisponible,
        esExtraccionTotal,
        tieneExtraccionesValidas,
        // Acciones
        escanearUbicacion,
        escanearLpnOrigen,
        escanearLpnDestino,
        seleccionarLpnDeUbicacion,
        actualizarCantidad,
        seleccionarTodos,
        limpiarSeleccion,
        resetearTodo,
        enviarExtraccion,
        // Setters
        setError,
        setSuccess,
        setUbicacionSeleccionada,
        setLpnOrigen,
        setLpnDestino,
        setLpnsEnUbicacion,
        setShowScanner: (value: boolean) => value, // Placeholder
    };
}