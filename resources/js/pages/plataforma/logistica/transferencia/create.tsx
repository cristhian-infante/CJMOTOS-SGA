import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import FormTransferencia from './components/create/FormTransferencia';
import { Producto, Sucursal } from './types/transferencia-create';

export interface TransferenciaCreateProps {
    sucursales: Sucursal[];
    productos: Producto[];
    userSucursalId: number;
}

export default function CreateTransferenciaSolicitud({ sucursales, productos, userSucursalId }: TransferenciaCreateProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: route('dashboard') },
        { title: 'Transferencias', href: route('transferencias.index') },
        { title: 'Crear Transferencia', href: '#' },
    ];
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Crear Transferencia" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <FormTransferencia sucursales={sucursales} productos={productos} userSucursalId={userSucursalId} />
            </div>
        </AppLayout>
    );
}
