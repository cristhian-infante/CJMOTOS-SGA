import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import ImportUnidades from './components/ImportUnidades/ImportUnidades';
import { useEffect } from 'react';
import { toast } from 'sonner';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Operaciones', href: '' },
    { title: 'Órdenes de Compra', href: route('ordenes-compras.index') },
    { title: 'Importación de Unidades', href: '#' },
];

interface Props {
    compra: {
        id: number;
        numero_orden: string;
        tipo_compra: string;
        estado: string;
    };
    vehiculos: Array<{
        id: number;
        producto_id: number;
        producto: {
            id: number;
            nombre: string;
            codigo_sku: string;
        };
        cantidad_pedida: number;
        cantidad_recibida?: number;
        precio_unitario: string;
    }>;
    proveedor: {
        id: number;
        razon_social: string;
    };
    sucursal: {
        id: number;
        nombre: string;
    };
}

export default function ImportCompras() {
    const { compra, vehiculos, proveedor, sucursal } = usePage<any>().props;
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Importación de Unidades" />

            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-4 md:p-6">
                {/* Header */}
                <div className="space-y-1">
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                        Importación de Unidades Físicas
                    </h1>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <span className="font-medium text-foreground">Orden:</span>
                            <span className="font-mono">{compra.numero_orden}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="font-medium text-foreground">Proveedor:</span>
                            <span>{proveedor?.razon_social}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="font-medium text-foreground">Sucursal:</span>
                            <span>{sucursal?.nombre}</span>
                        </div>
                    </div>
                </div>

                {/* Componente principal */}
                <ImportUnidades
                    compraId={compra.id}
                    compraNumero={compra.numero_orden}
                    vehiculos={vehiculos}
                />
            </div>
        </AppLayout>
    );
}