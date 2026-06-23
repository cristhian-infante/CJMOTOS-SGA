import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import FormTransferencia from './components/create/FormTransferencia';
import { Producto, Sucursal } from './types/transferencia-create';
import { Transferencia } from './types/transferencia';

export interface TransferenciaEditProps {
    transferencia: Transferencia;
    sucursales: Sucursal[];
    productos: Producto[];
    userSucursalId: number;
}

export default function EditTransferencia({ transferencia, sucursales, productos, userSucursalId }: TransferenciaEditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: route('dashboard') },
        { title: 'Transferencias', href: route('transferencias.index') },
        { title: 'Editar Transferencia', href: '#' },
        { title: transferencia.codigo_transferencia, href: '#' },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Editar Transferencia" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <FormTransferencia
                    sucursales={sucursales}
                    productos={productos}
                    userSucursalId={userSucursalId}
                    initialData={transferencia}
                    isEditing={true}
                />
            </div>
        </AppLayout>
    );
}