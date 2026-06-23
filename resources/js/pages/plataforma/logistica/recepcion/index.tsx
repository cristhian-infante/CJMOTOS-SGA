import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { useMediaQuery } from 'react-responsive';
import DesktopView from './components/DesktopView';
import MobileView from './components/MobileView';
import { BreadcrumbItem } from '@/types';





export default function RecepcionIndex({ compra, itemsPendientes, vehiculosPendientes, itemsCompletados, lpnsDisponibles, stats, puedeEditar, flash }: any) {
    
    // Detectar móvil correctamente
    const isMobile = useMediaQuery({ maxWidth: 768 });
    const isDesktop = useMediaQuery({ minWidth: 769 });
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel de Control', href: route('dashboard'), },
        { title: '...', href: '#', },
        { title: 'Recepción Empaquetar', href: route('recepcion.lista'), },
        { title: `N°: ${compra.numero_orden}`, href: '#', },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs} >
            <Head title={`Recepción - ${compra.numero_orden}`} />

            {isDesktop && (
                <DesktopView 
                    compra={compra}
                    itemsPendientes={itemsPendientes}
                    vehiculosPendientes={vehiculosPendientes}
                    itemsCompletados={itemsCompletados}
                    lpnsDisponibles={lpnsDisponibles}
                    stats={stats}
                    puedeEditar={puedeEditar}
                    flash={flash}
                />
            )}

            {isMobile && (
                <MobileView 
                    compra={compra}
                    itemsPendientes={itemsPendientes}
                    vehiculosPendientes={vehiculosPendientes}
                    lpnsDisponibles={lpnsDisponibles}
                    stats={stats}
                    puedeEditar={puedeEditar}
                />
            )}
        </AppLayout>
    );
}