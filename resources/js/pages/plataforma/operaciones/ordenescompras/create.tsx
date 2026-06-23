import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { MetodoPago, OrdenCompra, Producto, Proveedores, Sucursales } from './types';
import OrdenCompraForm from './OrdenCompraForm';


interface Props {
    proveedores: Proveedores[];
    sucursales: Sucursales[];
    productos: Producto[];
    metodo_pagos: MetodoPago[];
    ordencompra?: OrdenCompra;
}

export default function PageProps({proveedores,sucursales,productos,metodo_pagos,ordencompra}:Props) {
    const isEditing = !!ordencompra;
    // BreadcrumbItem
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel de Control', href: route('dashboard') },
        { title: 'Operaciones', href:'#' },
        { title: 'Ordenes de Compra', href: route('ordenes-compras.index') },
        {
            title: isEditing ? `Editar ${ordencompra?.numero_orden}` : 'Nueva Orden de Compra',
            href: isEditing ? route('ordenes-compras.edit', ordencompra?.numero_orden) : route('ordenes-compras.create')
        },
    ];

    
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={isEditing ? `Editar ${ordencompra?.numero_orden}` : 'Nueva Orden de Compra'} />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <OrdenCompraForm
                    proveedores={proveedores}
                    sucursales={sucursales}
                    productos={productos}
                    metodosPago={metodo_pagos}
                    ordenCompra={ordencompra}
                />
            </div>
        </AppLayout>
    );
}
