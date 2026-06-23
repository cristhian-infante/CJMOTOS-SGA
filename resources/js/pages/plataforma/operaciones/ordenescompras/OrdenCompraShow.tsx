import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import IndexDetalleCompra from './detalles/ordenes';
import { DetalleCompraProductos } from './types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard'), },
    { title: 'Operaciones', href: '#', },
    { title: 'Órdenes de Compra', href: route('ordenes-compras.index'), },
    { title: 'Detalle de la Orden', href: route('ordenes-compras.show', { id: '%id%' }), },
];

interface Props {
    detalle_orden_compra: DetalleCompraProductos;
}

export default function OrdenComprasShow({ detalle_orden_compra }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detalle de la Orden" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <IndexDetalleCompra detalleCompra={detalle_orden_compra} />
            </div>
        </AppLayout>
    );
}
