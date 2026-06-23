import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: route('dashboard') },
    { title: 'Logística y Almacén', href: '' },
    { title: 'Extraer LPN', href: route('funciones-lpn.extraer-lpn') },
];

export default function ExtraerLPN() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Extraer LPN" />
            <div className="dashboard-container w-full max-w-full overflow-x-hidden px-3 sm:px-4 md:px-6 py-3 md:py-4">
                Aqui se generara la vista para extraer lpn
            </div>
        </AppLayout>
    );
}