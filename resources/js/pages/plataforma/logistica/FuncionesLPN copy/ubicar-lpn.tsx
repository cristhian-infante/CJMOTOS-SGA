import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { MapPin, ScanBarcode, Package, AlertCircle, CheckCircle, Loader2, Navigation, QrCode, Home, ScanText } from 'lucide-react';
import { BarcodeScanner } from './components/scanner/BarcodeScanner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Logística y Almacén', href: '' },
    { title: 'Ubicar LPN', href: route('funciones-lpn.ubicar-lpn') },
];

interface Ubicacion {
    id: number;
    codigo_barras: string;
    pasillo: string;
    rack: string;
    nivel: number;
    estado: 'LIBRE' | 'OCUPADO' | 'RESERVADO' | 'BLOQUEADO';
    tipo_almacenamiento: string;
}

interface LpnInfo {
    id: number;
    codigo_lpn: string;
    sucursal_id: number;
    sucursal_nombre: string;
    ubicacion_id: number | null;
    ubicacion_codigo: string;
    ubicacion_actual: { id: number; codigo_barras: string } | null;
    estado: string;
    tipo_lpn: string;
    contenido: any[];
}

interface Props {
    lpn?: LpnInfo | null;
    ubicaciones: Ubicacion[];
}

export default function UbicarLPN({ lpn: initialLpn, ubicaciones }: Props) {
    const [showScanner, setShowScanner] = useState<'lpn' | 'ubicacion' | null>(null);
    const [lpn, setLpn] = useState<LpnInfo | null>(initialLpn || null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState<Ubicacion | null>(null);

    const { data, setData, post, processing, reset } = useForm({
        lpn_id: null as number | null,
        ubicacion_id: null as number | null,
    });

    // Escanear LPN
    const handleScanLpn = async (code: string) => {
        setShowScanner(null);
        setLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch(`/api/logistica/lpn/info/${encodeURIComponent(code)}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Error al obtener información del LPN');
            }

            setLpn(result.data);
            setData('lpn_id', result.data.id);
            
            // Si ya había una ubicación seleccionada, mantenerla
            if (ubicacionSeleccionada) {
                setData('ubicacion_id', ubicacionSeleccionada.id);
            } else {
                setData('ubicacion_id', result.data.ubicacion_actual?.id || null);
            }
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar el LPN');
        } finally {
            setLoading(false);
        }
    };

    // Escanear Ubicación
    const handleScanUbicacion = async (code: string) => {
        setShowScanner(null);
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/logistica/ubicacion/info/${encodeURIComponent(code)}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Código de ubicación no válido');
            }

            const ubicacion = result.data;

            // Validar que la ubicación pertenezca a la sucursal del usuario
            const sucursalId = lpn?.sucursal_id || auth().user?.sucursal_id;
            if (ubicacion.sucursal_id !== sucursalId) {
                throw new Error('La ubicación debe pertenecer a la misma sucursal');
            }

            if (ubicacion.estado !== 'LIBRE') {
                throw new Error(`La ubicación no está disponible. Estado actual: ${ubicacion.estado}`);
            }

            setUbicacionSeleccionada(ubicacion);
            setData('ubicacion_id', ubicacion.id);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar la ubicación');
        } finally {
            setLoading(false);
        }
    };

    const handleUbicacionChange = (ubicacionId: number) => {
        const ubicacion = ubicaciones.find(u => u.id === ubicacionId);
        setUbicacionSeleccionada(ubicacion || null);
        setData('ubicacion_id', ubicacionId);
        setError(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!data.lpn_id) {
            setError('Debe seleccionar un LPN primero');
            return;
        }

        if (!data.ubicacion_id) {
            setError('Debe seleccionar una ubicación');
            return;
        }

        post(route('funciones-lpn.lpn.ubicar'), {
            preserveScroll: true,
            onSuccess: (response) => {
                if (response.props.flash?.success) {
                    setSuccess(response.props.flash.success);
                } else {
                    setSuccess('LPN ubicado correctamente');
                }
                // Recargar información del LPN
                if (lpn) {
                    fetch(`/api/logistica/lpn/info/${lpn.codigo_lpn}`)
                        .then(res => res.json())
                        .then(result => {
                            if (result.data) {
                                setLpn(result.data);
                                setData('ubicacion_id', result.data.ubicacion_actual?.id || null);
                                setUbicacionSeleccionada(null);
                            }
                        });
                }
                setTimeout(() => setSuccess(null), 5000);
            },
            onError: (errors) => {
                const errorMsg = Object.values(errors).join(', ');
                setError(errorMsg);
            }
        });
    };

    const handleReset = () => {
        setLpn(null);
        setUbicacionSeleccionada(null);
        setData('lpn_id', null);
        setData('ubicacion_id', null);
        setError(null);
        setSuccess(null);
        reset();
    };

    // Filtrar ubicaciones libres (excluyendo la actual del LPN)
    const ubicacionesLibres = ubicaciones.filter(ubicacion => 
        ubicacion.estado === 'LIBRE' && ubicacion.id !== lpn?.ubicacion_id
    );

    const ubicacionActual = lpn?.ubicacion_actual 
        ? ubicaciones.find(u => u.id === lpn.ubicacion_actual?.id)
        : null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ubicar LPN" />

            {/* Scanner para LPN */}
            {showScanner === 'lpn' && (
                <BarcodeScanner
                    onScanComplete={handleScanLpn}
                    onClose={() => setShowScanner(null)}
                />
            )}

            {/* Scanner para Ubicación */}
            {showScanner === 'ubicacion' && (
                <BarcodeScanner
                    onScanComplete={handleScanUbicacion}
                    onClose={() => setShowScanner(null)}
                />
            )}

            <div className="w-full max-w-full overflow-x-hidden px-3 sm:px-4 md:px-6 py-3 md:py-4">
                <div className="max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Ubicar LPN</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Asigna un LPN/CTN a una ubicación física en el almacén
                            </p>
                        </div>
                        {/* <div className="flex gap-2">
                            <button
                                onClick={() => setShowScanner('lpn')}
                                disabled={loading}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                                <ScanBarcode size={18} />
                                Escanear LPN
                            </button>
                        </div> */}
                    </div>

                    {/* Success */}
                    {success && (
                        <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-start gap-3">
                            <CheckCircle className="text-green-500 shrink-0 mt-0.5" size={18} />
                            <p className="text-green-700 dark:text-green-300 text-sm">{success}</p>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                            <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
                            <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
                        </div>
                    )}

                    {/* Loading */}
                    {loading && (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="animate-spin text-indigo-500" size={32} />
                            <span className="ml-3 text-gray-600 dark:text-gray-400">Consultando...</span>
                        </div>
                    )}

                    {/* Formulario de ubicación */}
                    {lpn && !loading && (
                        <form onSubmit={handleSubmit}>
                            {/* Información del LPN */}
                            <div className="mb-6 bg-gray-50 dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <Package size={20} className="text-indigo-500" />
                                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">LPN seleccionado</h2>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowScanner('lpn')}
                                        className="text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 flex items-center gap-1"
                                    >
                                        <ScanText size={12} />
                                        Cambiar LPN
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Código LPN</p>
                                        <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">{lpn.codigo_lpn}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Tipo</p>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">{lpn.tipo_lpn}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Sucursal</p>
                                        <p className="text-sm text-gray-900 dark:text-white">{lpn.sucursal_nombre}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Estado actual</p>
                                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                                            lpn.estado === 'CON_STOCK' 
                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                : lpn.estado === 'VACIO'
                                                ? 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                                : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                        }`}>
                                            {lpn.estado}
                                        </span>
                                    </div>
                                </div>

                                {ubicacionActual && (
                                    <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                        <p className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-2">
                                            <Home size={14} />
                                            Ubicación actual: <span className="font-mono font-medium">{ubicacionActual.codigo_barras}</span>
                                            <span className="text-gray-400">| Pasillo {ubicacionActual.pasillo}, Rack {ubicacionActual.rack}, Nivel {ubicacionActual.nivel}</span>
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Selección de ubicación */}
                            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                                <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Navigation size={18} className="text-indigo-500" />
                                            <h3 className="font-semibold text-gray-900 dark:text-white">Seleccionar ubicación</h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowScanner('ubicacion')}
                                            className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                                        >
                                            <ScanText size={14} />
                                            Escanear ubicación
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Selecciona la ubicación física donde se encuentra el LPN (puedes escanear o elegir de la lista)
                                    </p>
                                </div>

                                {/* Ubicación escaneada recientemente */}
                                {ubicacionSeleccionada && (
                                    <div className="mx-4 mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle size={16} className="text-green-500" />
                                                <span className="text-xs font-medium text-green-700 dark:text-green-400">Última ubicación escaneada:</span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setUbicacionSeleccionada(null);
                                                    setData('ubicacion_id', null);
                                                }}
                                                className="text-xs text-gray-500 hover:text-gray-700"
                                            >
                                                Limpiar
                                            </button>
                                        </div>
                                        <div className="mt-2">
                                            <p className="font-mono font-medium text-gray-900 dark:text-white">{ubicacionSeleccionada.codigo_barras}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Pasillo {ubicacionSeleccionada.pasillo} · Rack {ubicacionSeleccionada.rack} · Nivel {ubicacionSeleccionada.nivel}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {ubicacionesLibres.length === 0 && !ubicacionActual && !ubicacionSeleccionada ? (
                                    <div className="p-8 text-center">
                                        <MapPin size={40} className="mx-auto text-gray-400 mb-3" />
                                        <p className="text-gray-500 dark:text-gray-400">No hay ubicaciones disponibles</p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Todas las ubicaciones de esta sucursal están ocupadas.
                                            Libera una ubicación o contacta al administrador.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="p-4">
                                        {/* Ubicación actual (si tiene) */}
                                        {ubicacionActual && (
                                            <div className="mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
                                                <label className="flex items-center gap-3 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="ubicacion"
                                                        value={ubicacionActual.id}
                                                        checked={data.ubicacion_id === ubicacionActual.id && !ubicacionSeleccionada}
                                                        onChange={() => handleUbicacionChange(ubicacionActual.id)}
                                                        className="text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <Home size={14} className="text-gray-500" />
                                                            <p className="font-mono font-medium text-gray-900 dark:text-white">
                                                                {ubicacionActual.codigo_barras} (Ubicación actual)
                                                            </p>
                                                        </div>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                                            Pasillo {ubicacionActual.pasillo} · Rack {ubicacionActual.rack} · Nivel {ubicacionActual.nivel}
                                                        </p>
                                                    </div>
                                                </label>
                                            </div>
                                        )}
                                        
                                        {/* Lista de ubicaciones disponibles */}
                                        {ubicacionesLibres.length > 0 && (
                                            <>
                                                {(ubicacionActual || ubicacionSeleccionada) && (
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 mt-3">
                                                        Otras ubicaciones disponibles:
                                                    </p>
                                                )}
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
                                                    {ubicacionesLibres.map((ubicacion) => (
                                                        <label
                                                            key={ubicacion.id}
                                                            className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                                                data.ubicacion_id === ubicacion.id
                                                                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                                                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                                                            }`}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name="ubicacion"
                                                                value={ubicacion.id}
                                                                checked={data.ubicacion_id === ubicacion.id}
                                                                onChange={() => handleUbicacionChange(ubicacion.id)}
                                                                className="mt-1 text-indigo-600 focus:ring-indigo-500"
                                                            />
                                                            <div className="flex-1">
                                                                <p className="font-mono font-medium text-gray-900 dark:text-white">
                                                                    {ubicacion.codigo_barras}
                                                                </p>
                                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                    Pasillo {ubicacion.pasillo} · Rack {ubicacion.rack} · Nivel {ubicacion.nivel}
                                                                </p>
                                                                <p className="text-xs text-gray-400 mt-1">
                                                                    {ubicacion.tipo_almacenamiento}
                                                                </p>
                                                            </div>
                                                        </label>
                                                    ))}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Resumen de la selección */}
                            {data.ubicacion_id && (
                                <div className="mt-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                                    <p className="text-sm text-indigo-700 dark:text-indigo-300 flex items-center gap-2">
                                        <MapPin size={16} />
                                        <span className="font-medium">Ubicación seleccionada:</span>
                                        <span className="font-mono">
                                            {ubicacionSeleccionada?.codigo_barras || 
                                             ubicaciones.find(u => u.id === data.ubicacion_id)?.codigo_barras || 
                                             'Seleccionada'}
                                        </span>
                                    </p>
                                </div>
                            )}

                            {/* Botones de acción */}
                            <div className="flex justify-end gap-3 pt-6">
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing || !data.ubicacion_id}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                                >
                                    {processing ? <Loader2 size={16} className="animate-spin" /> : <MapPin size={16} />}
                                    Asignar Ubicación
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Estado vacío - sin LPN */}
                    {!lpn && !loading && (
                        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                            <QrCode size={48} className="mx-auto text-gray-400 mb-3" />
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">No hay LPN seleccionado</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                                Escanea el código de un LPN/CTN para asignarle una ubicación
                            </p>
                            <button
                                onClick={() => setShowScanner('lpn')}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                            >
                                <ScanBarcode size={18} />
                                Escanear LPN
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}