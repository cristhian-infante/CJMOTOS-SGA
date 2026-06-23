import { useState, useRef, useCallback } from 'react';
import { router } from '@inertiajs/react';
import { ScanProducto } from './components-scanner/ScanProducto';
import { SelectLpnStep } from './components-scanner/SelectLpnStep';
import { ConfirmStep } from './components-scanner/ConfirmStep';
import { ScannerModal } from './components-scanner/ScannerModal';
import { AlertCircle } from 'lucide-react';

export default function MobileView({ compra, itemsPendientes, vehiculosPendientes, lpnsDisponibles, stats, puedeEditar }: any) {
    const [step, setStep] = useState<'scan' | 'select_lpn' | 'cantidad' | 'confirm'>('scan');
    const [scannedValue, setScannedValue] = useState('');
    const [scannedItem, setScannedItem] = useState<any>(null);
    const [selectedLpn, setSelectedLpn] = useState<any>(null);
    const [cantidad, setCantidad] = useState(1);
    const [error, setError] = useState('');
    const [scanningFor, setScanningFor] = useState<'producto' | 'lpn'>('producto');
    const [showScanner, setShowScanner] = useState(false);
    const [showSinProductosModal, setShowSinProductosModal] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const mostrarSinProductosModal = () => {
        setShowSinProductosModal(true);
    };

    const cerrarSinProductosModal = () => {
        setShowSinProductosModal(false);
        router.get(route('recepcion.lista'));
    };

    // 🔥 CORREGIDO: Calcular total real de pendientes
    const calcularTotalPendientes = () => {
        const totalProductos = stats?.total_productos_pendientes ?? 0;
        const totalVehiculos = stats?.total_vehiculos_pendientes ?? 0;
        return totalProductos + totalVehiculos;
    };

    const verificarYEjecutar = (accion: () => void) => {
        const totalPendientes = calcularTotalPendientes();
        if (totalPendientes === 0) {
            mostrarSinProductosModal();
        } else {
            accion();
        }
    };

    const buscarProductoPorCodigo = useCallback((codigo: string) => {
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

        const vehiculo = vehiculosPendientes?.find(
            (v: any) => v.nro_serie_chasis === codigo
        );
        if (vehiculo) {
            setScannedItem({ ...vehiculo, tipo: 'vehiculo' });
            setCantidad(1);
            setStep('select_lpn');
            setError('');
            return true;
        }

        setError('Código no encontrado');
        return false;
    }, [itemsPendientes, vehiculosPendientes]);

    const buscarLpnPorCodigo = useCallback((codigo: string) => {
        const lpnEncontrado = lpnsDisponibles?.find(
            (lpn: any) => lpn.codigo_lpn === codigo
        );
        if (lpnEncontrado) {
            if (scannedItem?.tipo === 'vehiculo' && lpnEncontrado.estado !== 'VACIO') {
                setError('Los vehículos solo pueden asignarse a LPN vacíos');
                return false;
            }
            if (scannedItem?.tipo === 'producto' && lpnEncontrado.tiene_vehiculos) {
                setError('No puedes mezclar productos con vehículos');
                return false;
            }
            setSelectedLpn(lpnEncontrado);
            if (scannedItem?.tipo === 'producto') {
                setStep('cantidad');
            } else {
                setStep('confirm');
            }
            setError('');
            return true;
        }
        setError('LPN no disponible');
        return false;
    }, [lpnsDisponibles, scannedItem]);

    const handleScanSuccess = useCallback((decodedText: string) => {
        setShowScanner(false);
        
        if (scanningFor === 'producto') {
            if (buscarProductoPorCodigo(decodedText)) {
                setTimeout(() => {
                    setScanningFor('lpn');
                    setShowScanner(true);
                }, 500);
            }
        } else if (scanningFor === 'lpn') {
            buscarLpnPorCodigo(decodedText);
        }
    }, [scanningFor, buscarProductoPorCodigo, buscarLpnPorCodigo]);

    const handleBuscarManual = (e: React.FormEvent) => {
        e.preventDefault();
        if (scannedValue.trim()) {
            if (buscarProductoPorCodigo(scannedValue.trim())) {
                setScannedValue('');
            }
        }
    };

    const abrirScannerProducto = () => {
        verificarYEjecutar(() => {
            setScanningFor('producto');
            setShowScanner(true);
        });
    };

    const abrirScannerLpn = () => {
        setScanningFor('lpn');
        setShowScanner(true);
    };

    const cerrarScanner = () => {
        setShowScanner(false);
    };

    const handleConfirmar = () => {
        if (scannedItem?.tipo === 'producto') {
            router.post(route('recepcion.asignar-producto'), {
                compra_detalle_id: scannedItem.detalle_id,
                producto_id: scannedItem.producto_id,
                lpn_id: selectedLpn.id,
                cantidad: cantidad,
                lote_id: scannedItem.lote_id,
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    resetearFlujo();
                    window.location.reload();
                },
                onError: (errors) => setError(Object.values(errors).join(', '))
            });
        } else if (scannedItem?.tipo === 'vehiculo') {
            router.post(route('recepcion.asignar-vehiculo'), {
                unidad_fisica_id: scannedItem.id,
                lpn_id: selectedLpn.id,
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    resetearFlujo();
                    window.location.reload();
                },
                onError: (errors) => setError(Object.values(errors).join(', '))
            });
        }
    };

    const resetearFlujo = () => {
        setStep('scan');
        setScannedItem(null);
        setSelectedLpn(null);
        setCantidad(1);
        setError('');
        setScannedValue('');
        setScanningFor('producto');
        setShowScanner(false);
    };

    const lpnsFiltrados = lpnsDisponibles?.filter((lpn: any) => {
        if (scannedItem?.tipo === 'vehiculo') {
            return lpn.estado === 'VACIO';
        }
        return !lpn.tiene_vehiculos;
    }) ?? [];

    return (
        <div className="flex h-full flex-1 flex-col bg-gray-100 dark:bg-gray-950">
            {/* Modal de "No hay más productos" */}
            {showSinProductosModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl dark:bg-gray-800">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                            <AlertCircle className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <h2 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">
                            ¡Recepción completada!
                        </h2>
                        <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
                            No quedan más productos o vehículos por empaquetar en esta orden.
                        </p>
                        <button
                            onClick={cerrarSinProductosModal}
                            className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                        >
                            Volver a la lista
                        </button>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="sticky top-0 z-10 border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Recepción</p>
                        <h1 className="text-lg font-bold text-gray-900 dark:text-white">{compra.numero_orden}</h1>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {compra.proveedor?.razon_social}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Progreso</p>
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats?.porcentaje ?? 0}%</p>
                    </div>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                    <div className="h-full rounded-full bg-blue-500 transition-all duration-300" style={{ width: `${stats?.porcentaje ?? 0}%` }} />
                </div>
            </div>

            <div className="flex-1 p-4">
                {step === 'scan' && (
                    <ScanProducto
                        scannedValue={scannedValue}
                        setScannedValue={setScannedValue}
                        onBuscar={handleBuscarManual}
                        onAbrirCamara={abrirScannerProducto}
                        stats={stats}
                        inputRef={inputRef}
                    />
                )}

                {step === 'select_lpn' && scannedItem && (
                    <SelectLpnStep
                        scannedItem={scannedItem}
                        cantidad={cantidad}
                        setCantidad={setCantidad}
                        selectedLpn={selectedLpn}
                        setSelectedLpn={setSelectedLpn}
                        lpnsFiltrados={lpnsFiltrados}
                        error={error}
                        onAbrirScannerLpn={abrirScannerLpn}
                        onCancelar={() => resetearFlujo()}
                        onContinuar={() => {
                            if (scannedItem.tipo === 'producto') {
                                setStep('cantidad');
                            } else {
                                setStep('confirm');
                            }
                        }}
                        onCambiarProducto={() => resetearFlujo()}
                    />
                )}

                {step === 'cantidad' && scannedItem && scannedItem.tipo === 'producto' && selectedLpn && (
                    <div className="space-y-4">
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                            <h3 className="mb-3 font-medium text-gray-900 dark:text-white">Cantidad a empaquetar</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-center gap-4">
                                    <button
                                        onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                                        className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 text-2xl font-bold transition-colors hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
                                        disabled={cantidad <= 1}
                                    >
                                        -
                                    </button>
                                    <div className="text-center">
                                        <input
                                            type="number"
                                            value={cantidad}
                                            onChange={(e) => {
                                                let val = parseInt(e.target.value);
                                                if (isNaN(val)) val = 1;
                                                if (val > scannedItem.cantidad_pendiente) val = scannedItem.cantidad_pendiente;
                                                if (val < 1) val = 1;
                                                setCantidad(val);
                                            }}
                                            className="w-24 rounded-xl border-2 border-blue-500 px-4 py-3 text-center text-3xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800"
                                            min={1}
                                            max={scannedItem.cantidad_pendiente}
                                        />
                                        <p className="mt-1 text-xs text-gray-500">Máximo: {scannedItem.cantidad_pendiente}</p>
                                    </div>
                                    <button
                                        onClick={() => setCantidad(Math.min(scannedItem.cantidad_pendiente, cantidad + 1))}
                                        className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 text-2xl font-bold transition-colors hover:bg-gray-100 disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800"
                                        disabled={cantidad >= scannedItem.cantidad_pendiente}
                                    >
                                        +
                                    </button>
                                </div>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {[1, 10, 50, 100, scannedItem.cantidad_pendiente].filter(v => v <= scannedItem.cantidad_pendiente).map((val) => (
                                        <button
                                            key={val}
                                            onClick={() => setCantidad(val)}
                                            className="rounded-full bg-gray-100 px-3 py-1 text-xs transition-colors hover:bg-blue-500 hover:text-white dark:bg-gray-800"
                                        >
                                            {val === scannedItem.cantidad_pendiente ? `Máx (${val})` : val}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        {error && (
                            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800/50 dark:bg-red-950/30 dark:text-red-400">
                                {error}
                            </div>
                        )}
                        <div className="flex gap-3">
                            <button onClick={() => setStep('select_lpn')} className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800">
                                Atrás
                            </button>
                            <button onClick={() => setStep('confirm')} className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700">
                                Continuar
                            </button>
                        </div>
                    </div>
                )}

                {step === 'confirm' && scannedItem && selectedLpn && (
                    <ConfirmStep
                        scannedItem={scannedItem}
                        cantidad={cantidad}
                        selectedLpn={selectedLpn}
                        error={error}
                        onAtras={() => {
                            if (scannedItem.tipo === 'producto') {
                                setStep('cantidad');
                            } else {
                                setStep('select_lpn');
                            }
                        }}
                        onConfirmar={handleConfirmar}
                    />
                )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 border-t border-gray-200 bg-white/95 px-4 py-3 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/95">
                <div className="flex justify-between text-sm">
                    <span className="text-gray-500 dark:text-gray-400">Completado:</span>
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                        {stats?.total_asignado ?? 0} / {stats?.total_esperado ?? 0} unidades
                    </span>
                </div>
            </div>

            {/* Modal del escáner */}
            <ScannerModal
                isOpen={showScanner}
                onClose={cerrarScanner}
                onScanSuccess={handleScanSuccess}
                title={scanningFor === 'producto' ? 'Escaneo de Producto' : 'Escaneo de LPN/CTN'}
                subtitle={scanningFor === 'producto' ? 'Identificando Producto' : 'Asignando Contenedor'}
                scannedItemName={scanningFor === 'lpn' && scannedItem ? scannedItem.nombre : null}
            />
        </div>
    );
}