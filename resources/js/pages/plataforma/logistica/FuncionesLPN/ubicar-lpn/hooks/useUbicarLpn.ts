import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { obtenerLpn } from '../services/lpn.service';
import { obtenerUbicacion } from '../services/ubicacion.service';
import type { LpnInfo, Ubicacion } from '../types/types';

interface Props {
    initialLpn?: LpnInfo | null;
    ubicaciones: Ubicacion[];
}

export function useUbicarLpn({ initialLpn = null, ubicaciones, }: Props) {
    const [lpn, setLpn] = useState<LpnInfo | null>(initialLpn);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState<Ubicacion | null>(null);

    const { data, setData, post, processing, reset } = useForm({
        lpn_id: null as number | null,
        ubicacion_id: null as number | null,
    });

    const handleScanLpn = async (code: string) => {
        setLoading(true);
        setError(null);

        try {
            const result = await obtenerLpn(code);
            setLpn(result);
            setData('lpn_id', result.id);

            if (ubicacionSeleccionada) {
                setData('ubicacion_id', ubicacionSeleccionada.id);
            } else {
                setData('ubicacion_id', result.ubicacion_actual?.id ?? null);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar el LPN');
        } finally {
            setLoading(false);
        }
    };

    const handleScanUbicacion = async (code: string) => {
        setLoading(true);
        setError(null);

        try {
            const ubicacion = await obtenerUbicacion(code);
            if (ubicacion.estado !== 'LIBRE') {
                throw new Error(`La ubicación no está libre`);
            }
            setUbicacionSeleccionada(ubicacion);
            setData('ubicacion_id', ubicacion.id);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar ubicación');
        } finally {
            setLoading(false);
        }
    };

    const handleUbicacionChange = (ubicacionId: number) => {
        const ubicacion = ubicaciones.find((u) => u.id === ubicacionId);
        setUbicacionSeleccionada(ubicacion || null);
        setData('ubicacion_id', ubicacionId);
        setError(null);
    };

    const clearUbicacionEscaneada = () => {
        setUbicacionSeleccionada(null);
        setData('ubicacion_id', null);
    };

    const handleReset = () => {
        setLpn(null);
        setError(null);
        setSuccess(null);
        setUbicacionSeleccionada(null);
        setData('lpn_id', null);
        setData('ubicacion_id', null);
        reset();
    };

    return {
        lpn,
        loading,
        error,
        success,
        setSuccess,
        setError,
        processing,
        data,
        ubicacionSeleccionada,
        handleScanLpn,
        handleScanUbicacion,
        handleUbicacionChange,
        clearUbicacionEscaneada,
        handleReset,
        post,
        setData,
    };
}