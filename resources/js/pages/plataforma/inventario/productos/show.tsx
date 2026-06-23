// show.tsx
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { type BreadcrumbItem } from '@/types';

import BodyShow from './show/body-show';

interface ShowPageProps {
    producto: any;
    resumen: any;
    sucursales: any[];
    unidades: any[];
    sucursal_actual_id: number;
}

export default function Show(props: ShowPageProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: route('dashboard') },
        { title: 'Productos', href: route('productos.index') },
        {
            title: props.producto.nombre,
            href: route('productos.show', props.producto.codigo_barras),
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={props.producto.nombre} />

            {/* Agregar padding horizontal y vertical */}
            <div className="px-4 py-6 md:px-6 lg:px-8">
                <BodyShow {...props} />
            </div>
        </AppLayout>
    );
}