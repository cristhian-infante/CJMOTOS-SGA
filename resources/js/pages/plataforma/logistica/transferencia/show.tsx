import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { TransferenciaShow } from './types/transferencia-show';
import DetalleTransferencia from './components/show/DetalleTransferencia';

interface Props {
    detalle_transferencia: TransferenciaShow;
}

export default function ViewTransferencia({ detalle_transferencia }: Props) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: route('dashboard') },
        { title: 'Transferencias', href: route('transferencias.index') },
        { title: 'Detalle de Transferencia', href: route('transferencias.show', { codigo_transferencia: detalle_transferencia.codigo_transferencia }) },
    ];
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ver Transferencia" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <DetalleTransferencia detalle_transferencia={detalle_transferencia} />
            </div>
        </AppLayout>
    );
}
