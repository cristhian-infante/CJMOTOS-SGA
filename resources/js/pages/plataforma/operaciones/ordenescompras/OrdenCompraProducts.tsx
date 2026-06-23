import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { DetalleCompraProductos } from './types';
import IndexProductosOC from './detalles/ordenes/IndexProductosOC';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard'), },
    { title: 'Operaciones', href: '#', },
    { title: 'Órdenes de Compra', href: route('ordenes-compras.index'), },
    { title: 'Producto de la OC', href: route('ordenes-compras.show', { id: '%id%' }), },
];

interface Props {
    detalle_orden_compra: DetalleCompraProductos;
}

export default function OrdenComprasShow({ detalle_orden_compra }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Detalle de la Orden" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <IndexProductosOC detalleCompra={detalle_orden_compra} />
            </div>
        </AppLayout>
    );
}
