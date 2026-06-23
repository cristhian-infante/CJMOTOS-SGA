import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import { type BreadcrumbItem } from '@/types';
import { BarcodeScanner } from './components/scanner/BarcodeScanner';
import { useUbicarLpn } from './ubicar-lpn/hooks/useUbicarLpn';
import { SuccessAlert } from './ubicar-lpn/components/SuccessAlert';
import { ErrorAlert } from './ubicar-lpn/components/ErrorAlert';
import { LoadingState } from './ubicar-lpn/components/LoadingState';
import { LpnEmptyState } from './ubicar-lpn/components/LpnEmptyState';
import { LpnInfoCard } from './ubicar-lpn/components/LpnInfoCard';
import { UbicacionSelector } from './ubicar-lpn/components/UbicacionSelector';
import { UbicarActions } from './ubicar-lpn/components/UbicarActions';

import type { LpnInfo, Ubicacion } from './ubicar-lpn/types/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Logística y Almacén', href: '' },
    { title: 'Ubicar LPN', href: route('funciones-lpn.ubicar-lpn') },
];

interface Props {
    lpn?: LpnInfo | null;
    ubicaciones: Ubicacion[];
}

export default function UbicarLPN({ lpn: initialLpn, ubicaciones, }: Props) {
    const [showScanner, setShowScanner] = useState<'lpn' | 'ubicacion' | null>(null);
    const { lpn, loading, error, success, data, processing, ubicacionSeleccionada, handleScanLpn, handleScanUbicacion, handleUbicacionChange, clearUbicacionEscaneada, handleReset, } = useUbicarLpn({ initialLpn, ubicaciones, });
    const ubicacionActual = lpn?.ubicacion_actual ? ubicaciones.find((u) => u.id === lpn.ubicacion_actual?.id) : null;
    const ubicacionesLibres = ubicaciones.filter((u) => u.estado === 'LIBRE' && u.id !== lpn?.ubicacion_id);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ubicar LPN" />

            {showScanner === 'lpn' && (
                <BarcodeScanner
                    onScanComplete={(code) => {
                        setShowScanner(null);
                        handleScanLpn(code);
                    }}
                    onClose={() => setShowScanner(null)}
                />
            )}

            {showScanner === 'ubicacion' && (
                <BarcodeScanner
                    onScanComplete={(code) => {
                        setShowScanner(null);
                        handleScanUbicacion(code);
                    }}
                    onClose={() => setShowScanner(null)}
                />
            )}

            <div className="dashboard-container w-full max-w-full overflow-x-hidden px-3 sm:px-4 md:px-6 py-3 md:py-4">

                {success && (
                    <SuccessAlert
                        message={success}
                    />
                )}

                {error && (
                    <ErrorAlert
                        message={error}
                    />
                )}

                {loading && <LoadingState />}

                {!loading && !lpn && (
                    <LpnEmptyState
                        onScan={() => setShowScanner('lpn')}
                    />
                )}

                {!loading && lpn && (
                    <form>
                        <LpnInfoCard 
                            lpn={lpn}
                            ubicacionActual={ubicacionActual}
                            onCambiarLpn={() => setShowScanner('lpn')}
                        />

                        <UbicacionSelector
                            ubicaciones={ubicacionesLibres}
                            ubicacionActual={ubicacionActual}
                            ubicacionEscaneada={ubicacionSeleccionada}
                            selectedId={data.ubicacion_id}
                            onSelect={handleUbicacionChange}
                            onClearEscaneada={clearUbicacionEscaneada}
                            onScan={() => setShowScanner('ubicacion')}
                        />

                        <UbicarActions
                            processing={processing}
                            disabled={!data.ubicacion_id}
                            onCancel={handleReset}
                        />
                    </form>
                )}
            </div>
        </AppLayout>
    );
}