import AppLayout from "@/layouts/app-layout";
import { BreadcrumbItem } from "@/types";
import { Head, router, usePage } from "@inertiajs/react";
import React, { useState } from "react";
import { toast } from "sonner"; // o tu librería de notificaciones
import ProductoForm from "./components/Forms/ProductoForm";

export default function ProductoFormPage() {
    const { props } = usePage<any>();
    const { producto, categorias, marcas, flash } = props;
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Determinamos si estamos editando basándonos en si el objeto existe
    const isEditing = !!producto;

    // Función para manejar el envío del formulario
    const onSubmit = (data: any) => {
        setIsSubmitting(true);

        if (isEditing) {
            router.put(route('productos.update', producto.id), data, {
                onSuccess: () => {
                    toast.success('Producto actualizado exitosamente');
                    setIsSubmitting(false);
                },
                onError: (errors) => {
                    console.error(errors);
                    toast.error('Error al actualizar el producto');
                    setIsSubmitting(false);
                },
            });
        } else {
            router.post(route('productos.store'), data, {
                onSuccess: () => {
                    toast.success('Producto creado exitosamente');
                    setIsSubmitting(false);
                },
                onError: (errors) => {
                    console.error(errors);
                    toast.error('Error al crear el producto');
                    setIsSubmitting(false);
                },
            });
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Panel de Control', href: route('dashboard') },
        { title: 'Inventario', href: '#' },
        { title: 'Productos', href: route('productos.index') },
        isEditing
            ? { title: 'Editar Producto', href: '#' }
            : { title: 'Nuevo Producto', href: '#' },
        ...(isEditing && producto ? [{ title: producto.nombre, href: '#' }] : [])
    ];

    // Mostrar mensajes flash si existen
    React.useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={isEditing ? `Editar: ${producto.nombre}` : "Nuevo Producto"} />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold">
                        {isEditing ? `Editando: ${producto.nombre}` : "Registrar nuevo producto"}
                    </h1>
                    {isEditing && (
                        <div className="text-sm text-muted-foreground">
                            Creado: {new Date(producto.created_at).toLocaleDateString()}
                        </div>
                    )}
                </div>

                <ProductoForm
                    initialData={producto || {}}
                    onSubmit={onSubmit}
                    isEditing={isEditing}
                    categorias={categorias || []}
                    marcas={marcas || []}
                    isLoading={isSubmitting}
                />
            </div>
        </AppLayout>
    );
}