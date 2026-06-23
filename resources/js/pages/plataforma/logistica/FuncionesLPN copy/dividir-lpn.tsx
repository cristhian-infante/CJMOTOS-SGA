import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Divide, ScanBarcode, Package, AlertCircle, CheckCircle, Loader2, Trash2, ScanText, ArrowRight } from 'lucide-react';
import { BarcodeScanner } from './components/scanner/BarcodeScanner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Logística y Almacén', href: '' },
    { title: 'Dividir LPN', href: route('funciones-lpn.dividir-lpn') },
];

interface ProductoContenido {
    producto_id: number;
    producto_nombre: string;
    producto_codigo_sku: string;
    cantidad: number;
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
    contenido: ProductoContenido[];
}

interface DivisionItem {
    producto_id: number;
    cantidad: number;
    producto_nombre: string;
    max_cantidad: number;
    lote_id?: number;
    unidad_fisica_id?: number;
}

interface Props {
    lpn?: LpnInfo | null;
}

export default function DividirLPN({ lpn: initialLpn }: Props) {
    const [showScanner, setShowScanner] = useState<'origen' | 'destino' | null>(null);
    const [lpnOrigen, setLpnOrigen] = useState<LpnInfo | null>(initialLpn || null);
    const [lpnDestino, setLpnDestino] = useState<LpnInfo | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [divisiones, setDivisiones] = useState<DivisionItem[]>([]);

    const { data, setData, post, processing, reset } = useForm({
        lpn_origen_id: null as number | null,
        lpn_destino_id: null as number | null,
        divisiones: [] as { producto_id: number; cantidad: number; lote_id?: number; unidad_fisica_id?: number }[],
    });

    // Escanear LPN Origen
    const handleScanOrigen = async (code: string) => {
        setShowScanner(null);
        setLoading(true);
        setError(null);
        setSuccess(null);
        setLpnDestino(null);
        setDivisiones([]);

        try {
            const response = await fetch(`/api/logistica/lpn/info/${encodeURIComponent(code)}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Error al obtener información del LPN');
            }

            if (result.data.estado !== 'CON_STOCK') {
                throw new Error(`El LPN está en estado "${result.data.estado}" y no puede ser dividido`);
            }

            if (result.data.contenido.length === 0) {
                throw new Error('El LPN no contiene productos para dividir');
            }

            setLpnOrigen(result.data);
            setData('lpn_origen_id', result.data.id);
            
            // Inicializar divisiones con cantidades en 0
            const divisionesIniciales = result.data.contenido.map((item: ProductoContenido) => ({
                producto_id: item.producto_id,
                cantidad: 0,
                producto_nombre: item.producto_nombre,
                max_cantidad: item.cantidad,
                lote_id: item.lote_id,
                unidad_fisica_id: item.unidad_fisica_id,
            }));
            setDivisiones(divisionesIniciales);
            setData('divisiones', divisionesIniciales.map(d => ({
                producto_id: d.producto_id,
                cantidad: d.cantidad,
                lote_id: d.lote_id,
                unidad_fisica_id: d.unidad_fisica_id,
            })));

            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error al consultar el LPN');
        } finally {
            setLoading(false);
        }
    };

    // Escanear LPN Destino (vacío)
    const handleScanDestino = async (code: string) => {
        setShowScanner(null);
        setLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/logistica/lpn/info/${encodeURIComponent(code)}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'LPN destino no encontrado');
            }

            // Validar que el LPN destino esté vacío
            if (result.data.estado !== 'VACIO' && result.data.contenido.length > 0) {
                throw new Error('El LPN destino debe estar vacío para recibir los productos divididos');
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

    const handleCantidadChange = (productoId: number, cantidad: number, maxCantidad: number) => {
        const validCantidad = Math.min(Math.max(0, cantidad), maxCantidad);
        
        const nuevasDivisiones = divisiones.map(div => 
            div.producto_id === productoId 
                ? { ...div, cantidad: validCantidad }
                : div
        );
        
        setDivisiones(nuevasDivisiones);
        setData('divisiones', nuevasDivisiones.map(d => ({
            producto_id: d.producto_id,
            cantidad: d.cantidad,
            lote_id: d.lote_id,
            unidad_fisica_id: d.unidad_fisica_id,
        })));
    };

    // Seleccionar todos los productos (para división total)
    const handleSeleccionarTodos = () => {
        const nuevasDivisiones = divisiones.map(div => ({
            ...div,
            cantidad: div.max_cantidad,
        }));
        setDivisiones(nuevasDivisiones);
        setData('divisiones', nuevasDivisiones.map(d => ({
            producto_id: d.producto_id,
            cantidad: d.cantidad,
            lote_id: d.lote_id,
            unidad_fisica_id: d.unidad_fisica_id,
        })));
    };

    // Limpiar selección
    const handleLimpiarSeleccion = () => {
        const nuevasDivisiones = divisiones.map(div => ({ ...div, cantidad: 0 }));
        setDivisiones(nuevasDivisiones);
        setData('divisiones', nuevasDivisiones.map(d => ({
            producto_id: d.producto_id,
            cantidad: d.cantidad,
            lote_id: d.lote_id,
            unidad_fisica_id: d.unidad_fisica_id,
        })));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!data.lpn_origen_id) {
            setError('Debe seleccionar un LPN origen');
            return;
        }

        if (!data.lpn_destino_id) {
            setError('Debe escanear un LPN destino vacío');
            return;
        }

        const divisionesValidas = divisiones.filter(d => d.cantidad > 0);
        
        if (divisionesValidas.length === 0) {
            setError('Debe seleccionar al menos un producto para dividir');
            return;
        }

        const cantidadTotalDividir = divisionesValidas.reduce((sum, d) => sum + d.cantidad, 0);
        const cantidadTotalDisponible = lpnOrigen?.contenido.reduce((sum, p) => sum + p.cantidad, 0) || 0;
        const esDivisionTotal = cantidadTotalDividir === cantidadTotalDisponible;

        post(route('funciones-lpn.lpn.dividir'), {
            preserveScroll: true,
            onSuccess: (response: any) => {
                if (response.props.flash?.success) {
                    setSuccess(response.props.flash.success);
                } else {
                    setSuccess('División realizada correctamente');
                }
                // Resetear estado
                setLpnOrigen(null);
                setLpnDestino(null);
                setDivisiones([]);
                reset();
                setTimeout(() => setSuccess(null), 5000);
            },
            onError: (errors) => {
                const errorMsg = Object.values(errors).join(', ');
                setError(errorMsg);
            }
        });
    };

    const handleReset = () => {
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dividir LPN" />

            {/* Scanner para LPN Origen */}
            {showScanner === 'origen' && (
                <BarcodeScanner
                    onScanComplete={handleScanOrigen}
                    onClose={() => setShowScanner(null)}
                />
            )}

            {/* Scanner para LPN Destino */}
            {showScanner === 'destino' && (
                <BarcodeScanner
                    onScanComplete={handleScanDestino}
                    onClose={() => setShowScanner(null)}
                />
            )}

            <div className="w-full max-w-full overflow-x-hidden px-3 sm:px-4 md:px-6 py-3 md:py-4">
                <div className="max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dividir LPN</h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Divide un LPN/CTN en múltiples unidades - Los productos se mueven a un LPN destino vacío
                            </p>
                        </div>
                        <button
                            onClick={() => setShowScanner('origen')}
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                        >
                            <ScanBarcode size={18} />
                            Escanear LPN Origen
                        </button>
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

                    {/* LPN Origen */}
                    {lpnOrigen && !loading && (
                        <>
                            <div className="mb-6 bg-gray-50 dark:bg-gray-800 rounded-xl p-5 border border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <Package size={20} className="text-indigo-500" />
                                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">LPN Origen</h2>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowScanner('origen')}
                                        className="text-xs text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 flex items-center gap-1"
                                    >
                                        <ScanBarcode size={12} />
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
                                        <p className="text-sm font-mono text-gray-900 dark:text-white">{lpnOrigen.ubicacion_codigo || 'No asignada'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Stock total</p>
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white">{cantidadTotalDisponible} unidades</p>
                                    </div>
                                </div>
                            </div>

                            {/* LPN Destino */}
                            <div className="mb-6 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                                <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Package size={18} className="text-green-500" />
                                            <h3 className="font-semibold text-gray-900 dark:text-white">LPN Destino</h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowScanner('destino')}
                                            className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm"
                                        >
                                            <ScanText size={14} />
                                            Escanear LPN Destino
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Escanea un LPN vacío (físico) para recibir los productos divididos
                                    </p>
                                </div>

                                {lpnDestino ? (
                                    <div className="p-4 bg-green-50 dark:bg-green-900/20">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-mono font-semibold text-green-700 dark:text-green-400">{lpnDestino.codigo_lpn}</p>
                                                <p className="text-xs text-green-600 dark:text-green-500 mt-1">
                                                    LPN destino listo para recibir {cantidadTotalDividir} unidades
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

                            {/* Selección de productos a dividir */}
                            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                                <div className="px-5 py-4 border-b border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-between flex-wrap gap-2">
                                        <div>
                                            <h3 className="font-semibold text-gray-900 dark:text-white">Productos a dividir</h3>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                Selecciona la cantidad a mover al LPN destino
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
                                    {divisiones.map((producto) => (
                                        <div key={producto.producto_id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-900 dark:text-white">{producto.producto_nombre}</p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        SKU: {lpnOrigen.contenido.find(p => p.producto_id === producto.producto_id)?.producto_codigo_sku}
                                                        {producto.lote_numero && ` | Lote: ${producto.lote_numero}`}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            Disponible: <span className="font-semibold">{producto.max_cantidad}</span>
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <label className="text-xs text-gray-600 dark:text-gray-400">Dividir:</label>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            max={producto.max_cantidad}
                                                            value={producto.cantidad}
                                                            onChange={(e) => handleCantidadChange(
                                                                producto.producto_id,
                                                                parseInt(e.target.value) || 0,
                                                                producto.max_cantidad
                                                            )}
                                                            className="w-20 rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-800 focus:ring-indigo-500 focus:border-indigo-500 text-center"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Información de la división */}
                            {cantidadTotalDividir > 0 && (
                                <div className={`mt-4 p-4 rounded-lg ${
                                    esDivisionTotal
                                        ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                                        : lpnDestino
                                        ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                                        : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
                                }`}>
                                    <div className="flex items-start gap-3">
                                        {esDivisionTotal ? (
                                            <AlertCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
                                        ) : lpnDestino ? (
                                            <CheckCircle size={20} className="text-green-500 shrink-0 mt-0.5" />
                                        ) : (
                                            <AlertCircle size={20} className="text-yellow-500 shrink-0 mt-0.5" />
                                        )}
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">
                                                {esDivisionTotal 
                                                    ? 'División TOTAL' 
                                                    : lpnDestino
                                                    ? 'División PARCIAL lista'
                                                    : 'Escanea un LPN destino'}
                                            </p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                                {esDivisionTotal
                                                    ? `Se moverán TODAS las ${cantidadTotalDividir} unidades al LPN destino. El LPN origen quedará vacío.`
                                                    : lpnDestino
                                                    ? `Se moverán ${cantidadTotalDividir} unidades al LPN ${lpnDestino.codigo_lpn}`
                                                    : `Falta escanear el LPN destino para ${cantidadTotalDividir} unidades`}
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
                                    onClick={handleSubmit}
                                    disabled={processing || cantidadTotalDividir === 0 || !lpnDestino}
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                                >
                                    {processing ? <Loader2 size={16} className="animate-spin" /> : <Divide size={16} />}
                                    {esDivisionTotal ? 'Dividir Todo' : `Dividir ${cantidadTotalDividir} unidades`}
                                </button>
                            </div>
                        </>
                    )}

                    {/* Estado vacío - sin LPN origen */}
                    {!lpnOrigen && !loading && (
                        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                            <Package size={48} className="mx-auto text-gray-400 mb-3" />
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">No hay LPN seleccionado</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">
                                Escanea el código de un LPN/CTN para comenzar la división
                            </p>
                            <button
                                onClick={() => setShowScanner('origen')}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                            >
                                <ScanBarcode size={18} />
                                Escanear LPN Origen
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}