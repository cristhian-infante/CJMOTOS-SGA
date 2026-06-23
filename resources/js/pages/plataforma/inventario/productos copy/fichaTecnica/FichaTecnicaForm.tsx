import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import FichaForm from './FichaForm';

export default function FichaTecnicaForm() {
    // 1. Mueve el hook aquí, dentro del componente
    const { producto, isEditing } = usePage<any>().props;

    // 2. Definimos la función onSubmit también adentro, 
    // para que pueda acceder a 'producto' e 'isEditing'
    const onSubmit = (data: any) => {
        if (isEditing) {
            router.put(route('productos.especificaciones.update', producto.id), data);
        } else {
            router.post(route('productos.especificaciones.store', producto.id), data);
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel de Control', href: route('dashboard') },
        { title: 'Inventario', href: '#' },
        { title: 'Productos', href: '/inventario/productos' },
        { title: 'Detalle Producto', href: route('productos.show', producto.slug) },
        {
            title: isEditing ? 'Editar Ficha Técnica' : 'Nueva Ficha Técnica',
            href: isEditing ? route('productos.ficha.edit', producto.slug) : '#'
        },
        { title: `${producto.nombre}`, href: '#' }
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${isEditing ? 'Editar Ficha Técnica' : 'Nueva Ficha Técnica'} - ${producto.nombre}`} />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <FichaForm
                    initialData={producto.especificaciones || {}}
                    onSubmit={onSubmit}
                    isEditing={isEditing}
                />
            </div>
        </AppLayout>
    );
}