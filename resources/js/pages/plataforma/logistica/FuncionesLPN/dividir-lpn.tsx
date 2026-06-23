import AppLayout from '@/layouts/app-layout';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { WmsFeedback } from './dividir-lpn-v2/components/wms-feedback';
import { WmsLoading } from './dividir-lpn-v2/components/wms-loading';
import { ScanBarcode, Trash2 } from 'lucide-react';
import { LpnInfo } from './dividir-lpn-v2/types/types';
import { useDividirLPN } from './dividir-lpn-v2/hooks/useDividirLPN';
import { BarcodeScanner } from './components/scanner/BarcodeScanner';
import { WmsHeader } from './dividir-lpn-v2/components/wms-header';
import { WmsEmptyState } from './dividir-lpn-v2/components/wms-empty-state';
import { WmsStepCard } from './dividir-lpn-v2/components/wms-step-card';
import { WmsLpnCard } from './dividir-lpn-v2/components/wms-lpn-card';
import { WmsProductList } from './dividir-lpn-v2/components/wms-product-list';
import { WmsActionBar } from './dividir-lpn-v2/components/wms-action-bar';
import { WmsSummaryBar } from './dividir-lpn-v2/components/wms-summary-bar';
import { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Logística y Almacén', href: '' },
    { title: 'Dividir LPN', href: route('funciones-lpn.dividir-lpn') },
];

interface Props {
    lpn?: LpnInfo | null;
}

export default function DividirLpnV2({
    lpn: initialLpn,
}: Props) {
    const [showScanner, setShowScanner] =
        useState<'origen' | 'destino' | null>(
            null
        );

    const { props } = usePage();
    
    const user = props.auth.user as any;
    const sucursalUsuarioId = user?.sucursal_id;
    const sucursalNombre = user?.sucursal?.nombre ?? 'Sucursal Principal';
    const usuarioNombre = user?.username || user?.email || 'Usuario';

    const {
        lpnOrigen,
        lpnDestino,

        loading,
        error,
        success,

        divisiones,

        processing,

        cantidadTotalDividir,
        cantidadTotalDisponible,

        tieneDivisionesValidas,

        escanearOrigen,
        escanearDestino,

        actualizarCantidad,

        seleccionarTodos,
        limpiarSeleccion,

        resetearTodo,

        enviarDivision,

        setError,
        setSuccess,

        setLpnDestino,
        setData,
    } = useDividirLPN(initialLpn);

    const handleScanOrigen = async (
        code: string
    ) => {
        setShowScanner(null);

        await escanearOrigen(
            code,
            sucursalUsuarioId
        );
    };

    const handleScanDestino = async (
        code: string
    ) => {
        setShowScanner(null);

        await escanearDestino(
            code,
            sucursalUsuarioId
        );
    };

    const handleSubmit = (
        e: React.FormEvent
    ) => {
        enviarDivision(e);
    };

    const limpiarDestino = () => {
        setLpnDestino(null);

        setData(
            'lpn_destino_id',
            null
        );
    };

    return (
       <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dividir LPN V2" />

            {showScanner === 'origen' && (
                <BarcodeScanner
                    onScanComplete={
                        handleScanOrigen
                    }
                    onClose={() =>
                        setShowScanner(null)
                    }
                />
            )}

            {showScanner === 'destino' && (
                <BarcodeScanner
                    onScanComplete={
                        handleScanDestino
                    }
                    onClose={() =>
                        setShowScanner(null)
                    }
                />
            )}

            {/* Layout responsive: padding reducido en móvil */}
            <div className="px-3 py-3 md:px-6 md:py-6">
                <div className="w-full">
                    
                    <WmsHeader
                        sucursal={sucursalNombre}
                        usuario={usuarioNombre}
                    />

                    {success && (
                        <WmsFeedback
                            type="success"
                            message={success}
                        />
                    )}

                    {error && (
                        <WmsFeedback
                            type="error"
                            message={error}
                        />
                    )}

                    {loading && (
                        <WmsLoading
                            message="Consultando LPN..."
                        />
                    )}

                    {!lpnOrigen &&
                        !loading && (
                            <WmsEmptyState
                                onScan={() =>
                                    setShowScanner(
                                        'origen'
                                    )
                                }
                            />
                        )}

                    {lpnOrigen &&
                        !loading && (
                            /* Grid responsiva: columna única en móvil, 2 columnas en desktop */
                            <div className="flex flex-col lg:grid lg:grid-cols-[1fr_320px] gap-4 md:gap-6">
                                
                                {/* COLUMNA IZQUIERDA - Main content */}
                                <div className="space-y-4 md:space-y-6 order-1">
                                    
                                    <WmsStepCard
                                        step={1}
                                        title="Escanear LPN Origen"
                                        completed={
                                            !!lpnOrigen
                                        }
                                    >
                                        <WmsLpnCard
                                            title="LPN Origen"
                                            lpn={
                                                lpnOrigen
                                            }
                                            action={
                                                <button
                                                    onClick={() =>
                                                        setShowScanner(
                                                            'origen'
                                                        )
                                                    }
                                                    className="h-8 md:h-10 px-3 md:px-4 rounded-lg border flex items-center gap-2 text-sm md:text-base"
                                                >
                                                    <ScanBarcode size={16} />
                                                    Cambiar
                                                </button>
                                            }
                                        />
                                    </WmsStepCard>

                                    <WmsStepCard
                                        step={2}
                                        title="Escanear LPN Destino"
                                        completed={
                                            !!lpnDestino
                                        }
                                    >
                                        <WmsLpnCard
                                            title="LPN Destino"
                                            lpn={
                                                lpnDestino
                                            }
                                            action={
                                                lpnDestino ? (
                                                    <button
                                                        onClick={
                                                            limpiarDestino
                                                        }
                                                        className="h-8 md:h-10 px-3 md:px-4 rounded-lg border text-red-500 flex items-center gap-2 text-sm md:text-base"
                                                    >
                                                        <Trash2 size={16} />
                                                        Limpiar
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() =>
                                                            setShowScanner(
                                                                'destino'
                                                            )
                                                        }
                                                        className="h-8 md:h-10 px-3 md:px-4 rounded-lg border flex items-center gap-2 text-sm md:text-base"
                                                    >
                                                        <ScanBarcode size={16} />
                                                        Escanear
                                                    </button>
                                                )
                                            }
                                        />
                                    </WmsStepCard>

                                    <WmsStepCard
                                        step={3}
                                        title="Seleccionar Productos"
                                    >
                                        <WmsProductList
                                            divisiones={
                                                divisiones
                                            }
                                            contenidoOrigen={
                                                lpnOrigen.contenido
                                            }
                                            onCantidadChange={
                                                actualizarCantidad
                                            }
                                            onSeleccionarTodos={
                                                seleccionarTodos
                                            }
                                            onLimpiarSeleccion={
                                                limpiarSeleccion
                                            }
                                        />
                                    </WmsStepCard>

                                    <WmsActionBar
                                        processing={
                                            processing
                                        }
                                        cantidadTotalDividir={
                                            cantidadTotalDividir
                                        }
                                        disabled={
                                            !lpnDestino ||
                                            !tieneDivisionesValidas
                                        }
                                        onSubmit={
                                            handleSubmit
                                        }
                                        onReset={
                                            resetearTodo
                                        }
                                    />
                                </div>

                                {/* SIDEBAR - Summary: En móvil va arriba, en desktop a la derecha */}
                                <div className="order-0 lg:order-2 mb-4 lg:mb-0">
                                    <WmsSummaryBar
                                        cantidadTotalDividir={
                                            cantidadTotalDividir
                                        }
                                        cantidadTotalDisponible={
                                            cantidadTotalDisponible
                                        }
                                        lpnDestino={
                                            lpnDestino
                                        }
                                    />
                                </div>
                            </div>
                        )}
                </div>
            </div>
        </AppLayout>
    );
}