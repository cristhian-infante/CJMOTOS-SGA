import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { DivisionItem, DivisionFormData, LpnInfo, ProductoContenido } from '../types/types';

export function useDividirLPN(initialLpn: LpnInfo | null = null) {
    const [lpnOrigen, setLpnOrigen] = useState<LpnInfo | null>(initialLpn);
    const [lpnDestino, setLpnDestino] = useState<LpnInfo | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [divisiones, setDivisiones] = useState<DivisionItem[]>([]);

    const { data, setData, post, processing, reset } = useForm<DivisionFormData>({
        lpn_origen_id: null,
        lpn_destino_id: null,
        divisiones: [],
    });

    const fetchLpnInfo = async (codigo: string): Promise<LpnInfo> => {
        const response = await fetch(`/api/logistica/lpn/info/${encodeURIComponent(codigo)}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Error al obtener información del LPN');
        }

        return result.data;
    };

    const validarLpnOrigen = (lpn: LpnInfo, sucursalUsuarioId: number): void => {
        // Validar estado
        if (lpn.estado !== 'CON_STOCK') {
            throw new Error(`El LPN está en estado "${lpn.estado}" y no puede ser dividido`);
        }

        // Validar que tenga contenido
        if (lpn.contenido.length === 0) {
            throw new Error('El LPN no contiene productos para dividir');
        }

        // Validar que pertenezca a la sucursal del usuario
        if (lpn.sucursal_id !== sucursalUsuarioId) {
            throw new Error(`El LPN pertenece a la sucursal "${lpn.sucursal_nombre}". Solo puedes dividir LPNs de tu sucursal actual.`);
        }
    };

    const validarLpnDestino = (lpn: LpnInfo, sucursalUsuarioId: number): void => {
        // Validar que esté vacío
        if (lpn.estado !== 'VACIO' && lpn.contenido.length > 0) {
            throw new Error('El LPN destino debe estar vacío para recibir los productos divididos');
        }

        // Validar que pertenezca a la misma sucursal que el origen
        if (lpn.sucursal_id !== sucursalUsuarioId) {
            throw new Error(`El LPN destino pertenece a la sucursal "${lpn.sucursal_nombre}". Debe ser de la misma sucursal que el LPN origen.`);
        }
    };

    const inicializarDivisiones = (contenido: ProductoContenido[]): DivisionItem[] => {
        return contenido.map((item) => ({
            producto_id: item.producto_id,
            cantidad: 0,
            producto_nombre: item.producto_nombre,
            max_cantidad: item.cantidad,
            lote_id: item.lote_id,
            unidad_fisica_id: item.unidad_fisica_id,
        }));
    };

    const escanearOrigen = async (codigo: string, sucursalUsuarioId: number): Promise<void> => {
        setLoading(true);
        setError(null);
        setSuccess(null);
        setLpnDestino(null);
        setDivisiones([]);

        try {
            const lpn = await fetchLpnInfo(codigo);
            validarLpnOrigen(lpn, sucursalUsuarioId);

            setLpnOrigen(lpn);
            setData('lpn_origen_id', lpn.id);

            const nuevasDivisiones = inicializarDivisiones(lpn.contenido);
            setDivisiones(nuevasDivisiones);
            setData('divisiones', nuevasDivisiones.map((d) => ({
                producto_id: d.producto_id,
                cantidad: d.cantidad,
                lote_id: d.lote_id,
                unidad_fisica_id: d.unidad_fisica_id,
            })));
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar el LPN');
        } finally {
            setLoading(false);
        }
    };

    const escanearDestino = async (codigo: string, sucursalUsuarioId: number): Promise<void> => {
        setLoading(true);
        setError(null);

        try {
            const lpn = await fetchLpnInfo(codigo);
            validarLpnDestino(lpn, sucursalUsuarioId);

            setLpnDestino(lpn);
            setData('lpn_destino_id', lpn.id);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar el LPN destino');
        } finally {
            setLoading(false);
        }
    };

    const actualizarCantidad = (productoId: number, cantidad: number): void => {
        const producto = divisiones.find((d) => d.producto_id === productoId);
        if (!producto) return;

        const cantidadValida = Math.min(Math.max(0, cantidad), producto.max_cantidad);

        const nuevasDivisiones = divisiones.map((div) =>
            div.producto_id === productoId ? { ...div, cantidad: cantidadValida } : div
        );

        setDivisiones(nuevasDivisiones);
        setData('divisiones', nuevasDivisiones.map((d) => ({
            producto_id: d.producto_id,
            cantidad: d.cantidad,
            lote_id: d.lote_id,
            unidad_fisica_id: d.unidad_fisica_id,
        })));
    };

    const seleccionarTodos = (): void => {
        const nuevasDivisiones = divisiones.map((div) => ({
            ...div,
            cantidad: div.max_cantidad,
        }));
        setDivisiones(nuevasDivisiones);
        setData('divisiones', nuevasDivisiones.map((d) => ({
            producto_id: d.producto_id,
            cantidad: d.cantidad,
            lote_id: d.lote_id,
            unidad_fisica_id: d.unidad_fisica_id,
        })));
    };

    const limpiarSeleccion = (): void => {
        const nuevasDivisiones = divisiones.map((div) => ({ ...div, cantidad: 0 }));
        setDivisiones(nuevasDivisiones);
        setData('divisiones', nuevasDivisiones.map((d) => ({
            producto_id: d.producto_id,
            cantidad: d.cantidad,
            lote_id: d.lote_id,
            unidad_fisica_id: d.unidad_fisica_id,
        })));
    };

    const resetearTodo = (): void => {
        setLpnOrigen(null);
        setLpnDestino(null);
        setDivisiones([]);
        setError(null);
        setSuccess(null);
        reset();
    };

    const cantidadTotalDividir = divisiones.reduce((sum, d) => sum + d.cantidad, 0);
    const cantidadTotalDisponible = lpnOrigen?.contenido.reduce((sum, p) => sum + p.cantidad, 0) || 0;
    const esDivisionTotal = cantidadTotalDividir === cantidadTotalDisponible && cantidadTotalDividir > 0;
    const tieneDivisionesValidas = divisiones.some((d) => d.cantidad > 0);

    const enviarDivision = (e: React.FormEvent, onSuccess?: () => void): void => {
        e.preventDefault();

        if (!data.lpn_origen_id) {
            setError('Debe seleccionar un LPN origen');
            return;
        }

        if (!data.lpn_destino_id) {
            setError('Debe escanear un LPN destino vacío');
            return;
        }

        if (!tieneDivisionesValidas) {
            setError('Debe seleccionar al menos un producto para dividir');
            return;
        }

        post(route('funciones-lpn.lpn.dividir'), {
            preserveScroll: true,
            onSuccess: (response: any) => {
                const mensaje = response.props.flash?.success || '✅ División realizada correctamente';
                setSuccess(mensaje);
                resetearTodo();
                onSuccess?.();
            },
            onError: (errors) => {
                const errorMsg = Object.values(errors).join(', ');
                setError(errorMsg);
            },
        });
    };

    return {
        // Estado
        lpnOrigen,
        lpnDestino,
        loading,
        error,
        success,
        divisiones,
        processing,
        data,
        // Cantidades
        cantidadTotalDividir,
        cantidadTotalDisponible,
        esDivisionTotal,
        tieneDivisionesValidas,
        // Acciones
        escanearOrigen,
        escanearDestino,
        actualizarCantidad,
        seleccionarTodos,
        limpiarSeleccion,
        resetearTodo,
        enviarDivision,
        // Setters para UI
        setError,
        setSuccess,
        setLpnDestino,
        setData,
    };
}