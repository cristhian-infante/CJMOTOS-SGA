import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { RecepcionTransferencia } from './types/transferencia-recepcion';
import { RecepcionBody } from './recepcion/RecepcionBody';

interface Props {
    transferencia: RecepcionTransferencia
}
export default function Recepcion({ transferencia }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: route('dashboard') },
        { title: 'Operaciones', href: '' },
        { title: 'Transferencias', href: route('transferencias.index') },
        { title: 'Recepción de Transferencia', href: '' },
        { title: transferencia.codigo_transferencia, href: '' }
    ];
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Recepción de Transferencia" />
            <div className="dashboard-container w-full max-w-full overflow-x-hidden px-3 sm:px-4 md:px-6 py-3 md:py-4">
                <RecepcionBody transferencia={transferencia} />
            </div>
        </AppLayout>
    );
}