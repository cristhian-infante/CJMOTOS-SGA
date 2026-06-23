import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { PackageOpen, ScanBarcode, Package, AlertCircle, CheckCircle, Loader2, MapPin, QrCode, ArrowRight, ScanText, Search, Plus, Trash2 } from 'lucide-react';
import { BarcodeScanner } from './components/scanner/BarcodeScanner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Logística y Almacén', href: '' },
    { title: 'Extraer LPN', href: route('funciones-lpn.extraer-lpn') },
];

interface ProductoExtraccion {
    producto_id: number;
    producto_nombre: string;
    producto_codigo_sku: string;
    cantidad_disponible: number;
    cantidad_a_extraer: number;
    lote_id?: number;
    lote_numero?: string;
    unidad_fisica_id?: number;
    unidad_fisica_serie?: string;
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
    contenido: ProductoExtraccion[];
}

interface Ubicacion {
    id: number;
    codigo_barras: string;
    pasillo: string;
    rack: string;
    nivel: number;
    estado: string;
    tipo_almacenamiento: string;
    sucursal_id: number;
}

interface Props {
    ubicaciones: Ubicacion[];
}

export default function ExtraerLPN({ ubicaciones }: Props) {
    const [showScanner, setShowScanner] = useState<'ubicacion' | 'lpn' | 'lpnDestino' | null>(null);
    const [ubicacionSeleccionada, setUbicacionSeleccionada] = useState<Ubicacion | null>(null);
    const [lpnOrigen, setLpnOrigen] = useState<LpnInfo | null>(null);
    const [lpnDestino, setLpnDestino] = useState<LpnInfo | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [cargandoLpns, setCargandoLpns] = useState(false);
    const [lpnsEnUbicacion, setLpnsEnUbicacion] = useState<LpnInfo[]>([]);
    const [modoExtraccion, setModoExtraccion] = useState<'total' | 'parcial' | null>(null);

    const { data, setData, post, processing, reset } = useForm({
        lpn_origen_id: null as number | null,
        lpn_destino_id: null as number | null, // Para extracción parcial
        extracciones: [] as { producto_id: number; cantidad: number; lote_id?: number; unidad_fisica_id?: number }[],
    });

    // Escanear ubicación primero
    const handleScanUbicacion = async (code: string) => {
        setShowScanner(null);
        setLoading(true);
        setError(null);
        setSuccess(null);
        setLpnOrigen(null);
        setLpnDestino(null);
        setLpnsEnUbicacion([]);
        setModoExtraccion(null);

        try {
            const response = await fetch(`/api/logistica/ubicacion/info/${encodeURIComponent(code)}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Código de ubicación no válido');
            }

            const ubicacion = result.data;
            setUbicacionSeleccionada(ubicacion);
            await cargarLpnsDeUbicacion(ubicacion.id);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar la ubicación');
        } finally {
            setLoading(false);
        }
    };

    // Cargar LPNs de una ubicación
    const cargarLpnsDeUbicacion = async (ubicacionId: number) => {
        setCargandoLpns(true);
        try {
            const response = await fetch(`/api/logistica/ubicacion/${ubicacionId}/lpns`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Error al cargar LPNs');
            }

            setLpnsEnUbicacion(result.data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al cargar LPNs');
            setLpnsEnUbicacion([]);
        } finally {
            setCargandoLpns(false);
        }
    };

    // Escanear LPN Origen
    const handleScanLpnOrigen = async (code: string) => {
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

            if (result.data.estado !== 'CON_STOCK') {
                throw new Error(`El LPN está en estado "${result.data.estado}" y no se puede extraer contenido`);
            }

            if (result.data.contenido.length === 0) {
                throw new Error('El LPN no contiene productos para extraer');
            }

            // Si el LPN tiene ubicación, cargar también esa ubicación
            if (result.data.ubicacion_actual) {
                const ubicacionResponse = await fetch(`/api/logistica/ubicacion/info/${result.data.ubicacion_actual.codigo_barras}`);
                const ubicacionResult = await ubicacionResponse.json();
                if (ubicacionResult.success) {
                    setUbicacionSeleccionada(ubicacionResult.data);
                }
            }

            setLpnOrigen(result.data);
            setData('lpn_origen_id', result.data.id);
            
            // Inicializar extracciones con cantidades en 0
            const extraccionesIniciales = result.data.contenido.map((item: ProductoExtraccion) => ({
                producto_id: item.producto_id,
                cantidad: 0,
                lote_id: item.lote_id,
                unidad_fisica_id: item.unidad_fisica_id,
            }));
            setData('extracciones', extraccionesIniciales);

            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar el LPN');
        } finally {
            setLoading(false);
        }
    };

    // Escanear LPN Destino (para extracción parcial)
    const handleScanLpnDestino = async (code: string) => {
        setShowScanner(null);
        setLoading(true);
        setError(null);

        try {
            // Verificar que el LPN destino existe
            const response = await fetch(`/api/logistica/lpn/info/${encodeURIComponent(code)}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'LPN destino no encontrado');
            }

            // Validar que el LPN destino esté vacío
            if (result.data.estado !== 'VACIO' && result.data.contenido.length > 0) {
                throw new Error('El LPN destino debe estar vacío para recibir productos');
            }

            setLpnDestino(result.data);
            setData('lpn_destino_id', result.data.id);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar el LPN destino');
        } finally {
            setLoading(false);
        }
    };

    const handleSeleccionarLpnOrigen = async (lpn: LpnInfo) => {
        setLpnOrigen(lpn);
        setData('lpn_origen_id', lpn.id);
        
        const extraccionesIniciales = lpn.contenido.map((item: ProductoExtraccion) => ({
            producto_id: item.producto_id,
            cantidad: 0,
            lote_id: item.lote_id,
            unidad_fisica_id: item.unidad_fisica_id,
        }));
        setData('extracciones', extraccionesIniciales);
        
        setError(null);
    };

    const handleCantidadChange = (productoId: number, cantidad: number, maxCantidad: number) => {
        const validCantidad = Math.min(Math.max(0, cantidad), maxCantidad);
        
        const nuevasExtracciones = data.extracciones.map(ext => 
            ext.producto_id === productoId 
                ? { ...ext, cantidad: validCantidad }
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

    // Seleccionar todos los productos (para extracción total rápida)
    const handleSeleccionarTodos = () => {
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

    // Limpiar selección
    const handleLimpiarSeleccion = () => {
        const nuevasExtracciones = data.extracciones.map(ext => ({ ...ext, cantidad: 0 }));
        setData('extracciones', nuevasExtracciones);
        setModoExtraccion(null);
        setLpnDestino(null);
        setData('lpn_destino_id', null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!data.lpn_origen_id) {
            setError('Debe seleccionar un LPN origen');
            return;
        }

        const extraccionesValidas = data.extracciones.filter(e => e.cantidad > 0);
        
        if (extraccionesValidas.length === 0) {
            setError('Debe seleccionar al menos un producto para extraer');
            return;
        }

        const cantidadTotalExtraer = extraccionesValidas.reduce((sum, e) => sum + e.cantidad, 0);
        const cantidadTotalDisponible = lpnOrigen?.contenido.reduce((sum, p) => sum + p.cantidad_disponible, 0) || 0;
        
        const esExtraccionTotal = cantidadTotalExtraer === cantidadTotalDisponible;

        // Para extracción parcial, se requiere LPN destino
        if (!esExtraccionTotal && !data.lpn_destino_id) {
            setError('Para extracción parcial, debe escanear un LPN destino vacío');
            return;
        }

        post(route('funciones-lpn.lpn.extraer'), {
            preserveScroll: true,
            onSuccess: (response) => {
                if (response.props.flash?.success) {
                    setSuccess(response.props.flash.success);
                } else {
                    setSuccess('Extracción realizada correctamente');
                }
                // Resetear estado
                setLpnOrigen(null);
                setLpnDestino(null);
                setModoExtraccion(null);
                setData('lpn_origen_id', null);
                setData('lpn_destino_id', null);
                setData('extracciones', []);
                // Recargar LPNs de la ubicación
                if (ubicacionSeleccionada) {
                    cargarLpnsDeUbicacion(ubicacionSeleccionada.id);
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Extraer LPN" />

            {/* Scanner para Ubicación */}
            {showScanner === 'ubicacion' && (
                <BarcodeScanner
                    onScanComplete={handleScanUbicacion}
                    onClose={() => setShowScanner(null)}
                />
            )}

            {/* Scanner para LPN Origen */}
            {showScanner === 'lpn' && (
                <BarcodeScanner
                    onScanComplete={handleScanLpnOrigen}
                    onClose={() => setShowScanner(null)}
                />
            )}

            {/* Scanner para LPN Destino */}
            {showScanner === 'lpnDestino' && (
                <BarcodeScanner
                    onScanComplete={handleScanLpnDestino}
                    onClose={() => setShowScanner(null)}
                />
            )}

            <div className="w-full max-w-full overflow-x-hidden px-3 sm:px-4 md:px-6 py-3 md:py-4">
                <div className="max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Extraer de LPN</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Extrae productos de un LPN/CTN - El LPN origen pierde los productos extraídos
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setShowScanner('ubicacion')}
                                disabled={loading}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                                <MapPin size={18} />
                                Escanear Ubicación
                            </button>
                            <button
                                onClick={() => setShowScanner('lpn')}
                                disabled={loading}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                            >
                                <ScanBarcode size={18} />
                                Escanear LPN Origen
                            </button>
                        </div>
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
                    {(loading || cargandoLpns) && (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="animate-spin text-indigo-500" size={32} />
                            <span className="ml-3 text-gray-600 dark:text-gray-400">
                                {cargandoLpns ? 'Cargando LPNs...' : 'Consultando...'}
                            </span>
                        </div>
                    )}

                    {/* Paso 1: Ubicación seleccionada */}
                    {ubicacionSeleccionada && !lpnOrigen && !loading && !cargandoLpns && (
                        <div className="mb-6 bg-gray-50 dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <MapPin size={20} className="text-green-500" />
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Ubicación seleccionada</h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="text-sm text-gray-500 hover:text-gray-700"
                                >
                                    Cambiar ubicación
                                </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Código</p>
                                    <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">{ubicacionSeleccionada.codigo_barras}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Ubicación</p>
                                    <p className="text-sm text-gray-900 dark:text-white">
                                        Pasillo {ubicacionSeleccionada.pasillo} · Rack {ubicacionSeleccionada.rack} · Nivel {ubicacionSeleccionada.nivel}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Tipo</p>
                                    <p className="text-sm text-gray-900 dark:text-white">{ubicacionSeleccionada.tipo_almacenamiento}</p>
                                </div>
                            </div>

                            {/* LPNs en esta ubicación */}
                            <div className="mt-6">
                                <h3 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <Package size={16} />
                                    LPNs en esta ubicación ({lpnsEnUbicacion.length})
                                </h3>
                                
                                {lpnsEnUbicacion.length === 0 ? (
                                    <div className="text-center py-6 bg-gray-100 dark:bg-gray-700/30 rounded-lg">
                                        <Package size={32} className="mx-auto text-gray-400 mb-2" />
                                        <p className="text-gray-500 dark:text-gray-400 text-sm">No hay LPNs en esta ubicación</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {lpnsEnUbicacion.map((lpn) => (
                                            <div
                                                key={lpn.id}
                                                onClick={() => handleSeleccionarLpnOrigen(lpn)}
                                                className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4 cursor-pointer hover:border-indigo-300 hover:shadow-md transition-all"
                                            >
                                                <div className="flex justify-between items-start">
                                                    <div>
                                                        <p className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">{lpn.codigo_lpn}</p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                            Tipo: {lpn.tipo_lpn} | Estado: {lpn.estado}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {lpn.contenido.reduce((sum, p) => sum + p.cantidad_disponible, 0)} unidades
                                                        </p>
                                                        <p className="text-xs text-gray-500">{lpn.contenido.length} producto(s)</p>
                                                    </div>
                                                </div>
                                                <div className="mt-2 flex flex-wrap gap-1">
                                                    {lpn.contenido.slice(0, 3).map((p) => (
                                                        <span key={p.producto_id} className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                                                            {p.producto_nombre}: {p.cantidad_disponible}
                                                        </span>
                                                    ))}
                                                    {lpn.contenido.length > 3 && (
                                                        <span className="text-xs text-gray-400">+{lpn.contenido.length - 3} más</span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Paso 2: LPN Origen seleccionado */}
                    {lpnOrigen && !loading && (
                        <form onSubmit={handleSubmit}>
                            {/* Información del LPN Origen */}
                            <div className="mb-6 bg-gray-50 dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <Package size={20} className="text-indigo-500" />
                                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">LPN Origen</h2>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setLpnOrigen(null);
                                            setLpnDestino(null);
                                            setModoExtraccion(null);
                                            setData('lpn_origen_id', null);
                                            setData('lpn_destino_id', null);
                                            setData('extracciones', []);
                                        }}
                                        className="text-sm text-gray-500 hover:text-gray-700"
                                    >
                                        Cambiar LPN
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Código LPN</p>
                                        <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">{lpnOrigen.codigo_lpn}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Tipo</p>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">{lpnOrigen.tipo_lpn}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Ubicación actual</p>
                                        <p className="text-sm font-mono text-gray-900 dark:text-white flex items-center gap-1">
                                            <MapPin size={14} />
                                            {lpnOrigen.ubicacion_codigo || 'No asignada'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Stock total</p>
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{cantidadTotalDisponible} unidades</p>
                                    </div>
                                </div>
                            </div>

                            {/* Selección de productos a extraer */}
                            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                                <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-between flex-wrap gap-2">
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">Productos a extraer</h3>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                Selecciona la cantidad a extraer de cada producto
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={handleSeleccionarTodos}
                                                className="text-xs bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400 px-3 py-1.5 rounded-lg"
                                            >
                                                Seleccionar todos
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleLimpiarSeleccion}
                                                className="text-xs bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-lg"
                                            >
                                                Limpiar
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-96 overflow-y-auto">
                                    {lpnOrigen.contenido.map((producto) => {
                                        const extraccion = data.extracciones.find(e => e.producto_id === producto.producto_id);
                                        const cantidadSeleccionada = extraccion?.cantidad || 0;

                                        return (
                                            <div key={producto.producto_id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                    <div className="flex-1">
                                                        <p className="font-medium text-gray-900 dark:text-white">{producto.producto_nombre}</p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                                            SKU: {producto.producto_codigo_sku}
                                                            {producto.lote_numero && ` | Lote: ${producto.lote_numero}`}
                                                            {producto.unidad_fisica_serie && ` | Serie: ${producto.unidad_fisica_serie}`}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-4">
                                                        <div className="text-right">
                                                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                                                Disponible: <span className="font-semibold">{producto.cantidad_disponible}</span>
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <label className="text-xs text-gray-600 dark:text-gray-400">Extraer:</label>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                max={producto.cantidad_disponible}
                                                                value={cantidadSeleccionada}
                                                                onChange={(e) => handleCantidadChange(
                                                                    producto.producto_id,
                                                                    parseInt(e.target.value) || 0,
                                                                    producto.cantidad_disponible
                                                                )}
                                                                className="w-20 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-800 focus:ring-indigo-500 focus:border-indigo-500 text-center"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Modo de extracción y LPN Destino (solo para parcial) */}
                            {modoExtraccion === 'parcial' && !esExtraccionTotal && (
                                <div className="mt-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                                    <div className="flex items-start gap-3">
                                        <ArrowRight size={20} className="text-yellow-500 shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="font-medium text-yellow-800 dark:text-yellow-300">
                                                Extracción Parcial - Se requiere LPN Destino
                                            </p>
                                            <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-1">
                                                Los {cantidadTotalExtraer} productos extraídos se moverán al LPN destino.
                                                El LPN origen mantendrá {cantidadTotalDisponible - cantidadTotalExtraer} unidades.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {!esExtraccionTotal && cantidadTotalExtraer > 0 && (
                                <div className="mt-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                                    <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <Package size={18} className="text-green-500" />
                                                <h3 className="font-semibold text-gray-900 dark:text-white">LPN Destino</h3>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => setShowScanner('lpnDestino')}
                                                className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
                                            >
                                                <ScanText size={14} />
                                                Escanear LPN Destino
                                            </button>
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                            Escanea un LPN vacío (físico) para recibir los productos extraídos
                                        </p>
                                    </div>

                                    {lpnDestino ? (
                                        <div className="p-4 bg-green-50 dark:bg-green-900/20">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-mono font-semibold text-green-700 dark:text-green-400">{lpnDestino.codigo_lpn}</p>
                                                    <p className="text-xs text-green-600 dark:text-green-500 mt-1">
                                                        LPN destino listo para recibir {cantidadTotalExtraer} unidades
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setLpnDestino(null);
                                                        setData('lpn_destino_id', null);
                                                    }}
                                                    className="text-red-500 hover:text-red-600"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="p-8 text-center">
                                            <div className="text-gray-400 mb-2">
                                                <Package size={32} className="mx-auto" />
                                            </div>
                                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                                Escanea un LPN vacío para recibir los productos
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Resumen final */}
                            {cantidadTotalExtraer > 0 && (
                                <div className={`mt-4 p-4 rounded-lg ${
                                    esExtraccionTotal
                                        ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                                        : lpnDestino
                                        ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                                        : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
                                }`}>
                                    <div className="flex items-start gap-3">
                                        {esExtraccionTotal ? (
                                            <AlertCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
                                        ) : lpnDestino ? (
                                            <CheckCircle size={20} className="text-green-500 shrink-0 mt-0.5" />
                                        ) : (
                                            <AlertCircle size={20} className="text-yellow-500 shrink-0 mt-0.5" />
                                        )}
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {esExtraccionTotal 
                                                    ? 'Extracción TOTAL confirmada' 
                                                    : lpnDestino
                                                    ? 'Extracción PARCIAL lista para ejecutar'
                                                    : 'Escanea un LPN destino para completar'}
                                            </p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                                {esExtraccionTotal
                                                    ? `Se extraerán todas las ${cantidadTotalExtraer} unidades. El LPN ${lpnOrigen.codigo_lpn} quedará vacío.`
                                                    : lpnDestino
                                                    ? `Se moverán ${cantidadTotalExtraer} unidades al LPN ${lpnDestino.codigo_lpn}`
                                                    : `Falta escanear el LPN destino para ${cantidadTotalExtraer} unidades`}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Botones de acción */}
                            <div className="flex justify-end gap-3 pt-6">
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                >
                                    Cancelar todo
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing || cantidadTotalExtraer === 0 || (!esExtraccionTotal && !lpnDestino)}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                                >
                                    {processing ? <Loader2 size={16} className="animate-spin" /> : <PackageOpen size={16} />}
                                    {esExtraccionTotal 
                                        ? `Extraer ${cantidadTotalExtraer} unidades (Total)` 
                                        : `Mover ${cantidadTotalExtraer} unidades a LPN Destino`}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Estado vacío - sin selección */}
                    {!ubicacionSeleccionada && !lpnOrigen && !loading && (
                        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                            <Search size={48} className="mx-auto text-gray-400 mb-3" />
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">Selecciona una ubicación o LPN</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                                Escanea el código de una ubicación para ver sus LPNs, o escanea directamente un LPN origen
                            </p>
                            <div className="flex justify-center gap-3">
                                <button
                                    onClick={() => setShowScanner('ubicacion')}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
                                >
                                    <MapPin size={18} />
                                    Escanear Ubicación
                                </button>
                                <button
                                    onClick={() => setShowScanner('lpn')}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                                >
                                    <ScanBarcode size={18} />
                                    Escanear LPN Origen
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}