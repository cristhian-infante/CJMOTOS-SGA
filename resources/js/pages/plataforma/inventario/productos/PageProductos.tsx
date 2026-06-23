import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { FormProductos } from './components/form/FormProductos';

interface Props {
    producto?: any;
    categorias?: any[];  // ← Agregar
    marcas?: any[];      // ← Agregar
}

export default function PageProductos({ producto, categorias = [], marcas = [] }: Props) {
    const isEditing = !!producto;

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: route('dashboard') },
        { title: 'Inventario', href: '' },
        { title: 'Productos', href: route('productos.index') },
        {
            title: isEditing ? `Editar: ${producto.nombre}` : 'Nuevo Producto',
            href: ''
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={isEditing ? `Editar: ${producto.nombre}` : "Nuevo Producto"} />
            <div className="dashboard-container w-full max-w-full overflow-x-hidden px-3 sm:px-4 md:px-6 py-3 md:py-4">
                <FormProductos
                    producto={producto}
                    categorias={categorias}
                    marcas={marcas}
                />
            </div>
        </AppLayout>
    );
}