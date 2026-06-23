import AppLayout from '@/layouts/app-layout';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { ScanBarcode, MapPin, Trash2 } from 'lucide-react';
import { Ubicacion } from './extraer-lpn/types/types';
import { useExtraerLPN } from './extraer-lpn/hooks/useExtraerLPN';
import { BarcodeScanner } from './components/scanner/BarcodeScanner';
import { WmsFeedback } from './extraer-lpn/components/wms-feedback';
import { WmsLoading } from './extraer-lpn/components/wms-loading';
import { WmsEmptyState } from './extraer-lpn/components/wms-empty-state';
import { WmsStepCard } from './extraer-lpn/components/wms-step-card';
import { WmsLocationCard } from './extraer-lpn/components/wms-location-card';
import { WmsLpnCard } from './extraer-lpn/components/wms-lpn-card';
import { WmsProductList } from './extraer-lpn/components/wms-product-list';
import { WmsActionBar } from './extraer-lpn/components/wms-action-bar';
import { WmsSummaryBar } from './extraer-lpn/components/wms-summary-bar';
import { WmsHeader } from './extraer-lpn/components/wms-header';

interface Props {
    ubicaciones?: Ubicacion[];
}

export default function ExtraerLPN({ ubicaciones: _ubicaciones }: Props) {
    const [showScanner, setShowScanner] = useState<'ubicacion' | 'lpn' | 'lpnDestino' | null>(null);
    const { props } = usePage();

    const user = props.auth.user as any;
    const sucursalUsuarioId = user?.sucursal_id;
    const sucursalNombre = user?.sucursal?.nombre ?? 'Sucursal Principal';
    const usuarioNombre = user?.username || user?.email || 'Usuario';

    const {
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
        cantidadTotalExtraer,
        cantidadTotalDisponible,
        esExtraccionTotal,
        tieneExtraccionesValidas,
        escanearUbicacion,
        escanearLpnOrigen,
        escanearLpnDestino,
        seleccionarLpnDeUbicacion,
        actualizarCantidad,
        seleccionarTodos,
        limpiarSeleccion,
        resetearTodo,
        enviarExtraccion,
        setUbicacionSeleccionada,
        setLpnOrigen,
        setLpnDestino,
    } = useExtraerLPN();

    const handleScanUbicacion = async (code: string) => {
        setShowScanner(null);
        await escanearUbicacion(code);
    };

    const handleScanLpnOrigen = async (code: string) => {
        setShowScanner(null);
        await escanearLpnOrigen(code, sucursalUsuarioId);
    };

    const handleScanLpnDestino = async (code: string) => {
        setShowScanner(null);
        await escanearLpnDestino(code, sucursalUsuarioId);
    };

    const handleSubmit = (e: React.FormEvent) => {
        enviarExtraccion(e);
    };

    const limpiarDestino = () => {
        setLpnDestino(null);
    };

    const cambiarUbicacion = () => {
        setUbicacionSeleccionada(null);
        setLpnOrigen(null);
        setLpnsEnUbicacion([]);
    };

    const cambiarLpnOrigen = () => {
        setLpnOrigen(null);
        setLpnDestino(null);
        setUbicacionSeleccionada(null);
    };

    const isLoading = loading || cargandoLpns;

    return (
        <AppLayout>
            <Head title="Extraer LPN" />

            {showScanner === 'ubicacion' && (
                <BarcodeScanner onScanComplete={handleScanUbicacion} onClose={() => setShowScanner(null)}  title="Escanear Ubicación"
                    subtitle="Enfoca el código de la ubicación"/>
            )}
            {showScanner === 'lpn' && (
                <BarcodeScanner onScanComplete={handleScanLpnOrigen} onClose={() => setShowScanner(null)} title="Escanear LPN Origen"
                    subtitle="Enfoca el código del LPN origen"/>
            )}
            {showScanner === 'lpnDestino' && (
                <BarcodeScanner onScanComplete={handleScanLpnDestino} onClose={() => setShowScanner(null)}  title="Escanear LPN Destino"
                    subtitle="Enfoca el código del LPN destino"/>
            )}

            <div className="px-3 py-3 md:px-6 md:py-6">
                <div className="w-full">
                    <WmsHeader sucursal={sucursalNombre} usuario={usuarioNombre} />

                    {success && <WmsFeedback type="success" message={success} />}
                    {error && <WmsFeedback type="error" message={error} />}
                    {isLoading && <WmsLoading message={cargandoLpns ? "Cargando LPNs..." : "Consultando..."} />}

                    {!ubicacionSeleccionada && !lpnOrigen && !isLoading && (
                        <WmsEmptyState
                            onScanUbicacion={() => setShowScanner('ubicacion')}
                            onScanLpn={() => setShowScanner('lpn')}
                        />
                    )}

                    {(ubicacionSeleccionada || lpnOrigen) && !isLoading && (
                        <div className="flex flex-col lg:grid lg:grid-cols-[1fr_320px] gap-4 md:gap-6">
                            {/* Columna principal */}
                            <div className="space-y-4 md:space-y-6 order-1">
                                {/* Paso 1: Ubicación o LPN Origen directo */}
                                {ubicacionSeleccionada && !lpnOrigen && (
                                    <WmsStepCard step={1} title="Ubicación seleccionada" completed={!!ubicacionSeleccionada}>
                                        <WmsLocationCard
                                            ubicacion={ubicacionSeleccionada}
                                            lpns={lpnsEnUbicacion}
                                            onLpnSelect={seleccionarLpnDeUbicacion}
                                            onClear={cambiarUbicacion}
                                        />
                                    </WmsStepCard>
                                )}

                                {/* LPN Origen */}
                                {lpnOrigen && (
                                    <WmsStepCard step={1} title="LPN Origen" completed={!!lpnOrigen}>
                                        <WmsLpnCard
                                            title="LPN Origen"
                                            lpn={lpnOrigen}
                                            showStock
                                            action={
                                                <button
                                                    onClick={cambiarLpnOrigen}
                                                    className="h-8 md:h-10 px-3 md:px-4 rounded-lg border flex items-center gap-2 text-sm md:text-base"
                                                >
                                                    <ScanBarcode size={16} />
                                                    Cambiar
                                                </button>
                                            }
                                        />
                                    </WmsStepCard>
                                )}

                                {/* Paso 2: LPN Destino (solo para extracción parcial) */}
                                {lpnOrigen && modoExtraccion === 'parcial' && !esExtraccionTotal && (
                                    <WmsStepCard step={2} title="LPN Destino" completed={!!lpnDestino}>
                                        <WmsLpnCard
                                            title="LPN Destino"
                                            lpn={lpnDestino}
                                            action={
                                                lpnDestino ? (
                                                    <button
                                                        onClick={limpiarDestino}
                                                        className="h-8 md:h-10 px-3 md:px-4 rounded-lg border text-red-500 flex items-center gap-2 text-sm md:text-base"
                                                    >
                                                        <Trash2 size={16} />
                                                        Limpiar
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => setShowScanner('lpnDestino')}
                                                        className="h-8 md:h-10 px-3 md:px-4 rounded-lg border flex items-center gap-2 text-sm md:text-base"
                                                    >
                                                        <MapPin size={16} />
                                                        Escanear LPN Vacío
                                                    </button>
                                                )
                                            }
                                        />
                                        {!lpnDestino && (
                                            <div className="mt-3 p-2 md:p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                                <p className="text-xs md:text-sm text-yellow-700 dark:text-yellow-400">
                                                    Escanea un LPN vacío (físico) para recibir los productos extraídos
                                                </p>
                                            </div>
                                        )}
                                    </WmsStepCard>
                                )}

                                {/* Paso 3: Productos */}
                                {lpnOrigen && (
                                    <WmsStepCard step={lpnOrigen && modoExtraccion === 'parcial' && !esExtraccionTotal ? 3 : 2} title="Productos a extraer">
                                        <WmsProductList
                                            productos={lpnOrigen.contenido}
                                            extracciones={[]}
                                            onCantidadChange={actualizarCantidad}
                                            onSeleccionarTodos={seleccionarTodos}
                                            onLimpiarSeleccion={limpiarSeleccion}
                                        />
                                    </WmsStepCard>
                                )}

                                {/* Action Bar */}
                                {lpnOrigen && (
                                    <WmsActionBar
                                        processing={processing}
                                        disabled={!tieneExtraccionesValidas || (!esExtraccionTotal && !lpnDestino)}
                                        cantidadTotalExtraer={cantidadTotalExtraer}
                                        esExtraccionTotal={esExtraccionTotal}
                                        onSubmit={handleSubmit}
                                        onReset={resetearTodo}
                                    />
                                )}
                            </div>

                            {/* Sidebar */}
                            <div className="order-0 lg:order-2 mb-4 lg:mb-0">
                                <WmsSummaryBar
                                    cantidadTotalExtraer={cantidadTotalExtraer}
                                    cantidadTotalDisponible={cantidadTotalDisponible}
                                    lpnDestino={lpnDestino}
                                    lpnOrigen={lpnOrigen}
                                    esExtraccionTotal={esExtraccionTotal}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}