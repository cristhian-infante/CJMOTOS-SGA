import { BreadcrumbItem } from "@/types";
import { OrdenCompra } from "./types";
import AppLayout from "@/layouts/app-layout";
import { usePerms } from "./hooks/permisos";
import { FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMemo, useEffect } from "react";
import { indexColumns } from "./components/indexColumns";
import { DataTable } from "@/components/data-table";
import { Head, usePage } from "@inertiajs/react";
import { toast } from "sonner";
import { exportToExcel } from "@/lib/exportTable";

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Operaciones', href: '#' },
    { title: 'Ordenes de Compra', href: route('ordenes-compras.index') },
];

interface Props {
    ordenes_compras: OrdenCompra[];
}

interface FlashProps {
    success?: string;
    error?: string;
    warning?: string;
    info?: string;
}

export default function Index({ ordenes_compras }: Props) {
    const Perm = usePerms();
    const showOrdenesCompra = Perm.showOrdenesCompra;
    const columns = useMemo(() => indexColumns(undefined, showOrdenesCompra), []);
    
    //Mensajes del Sistema(Controlador)
    const { props } = usePage();
    const flash = props.flash as unknown as FlashProps;
    useEffect(() => {
        if (flash.success) toast.success(flash.success);
        if (flash.error) toast.error(flash.error);
        if (flash.warning) toast.warning(flash.warning);
        if (flash.info) toast.info(flash.info);
    }, [flash.success, flash.error, flash.warning, flash.info]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Órdenes de Compra" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Gestión de Ordenes de Compra</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Administra tus Ordenes de Compra para un control preciso de la carga.</p>
                    </div>

                    <div className="flex flex-row items-center justify-center gap-3">
                        <Button onClick={() => exportToExcel(ordenes_compras, 'ordenes_compras_exportadas')} size="sm" variant="outline" className="gap-1">
                            <FileText size={16} />
                            Exportar
                        </Button>
                        {Perm.createOrdenesCompra && (
                            <Button
                                onClick={() => (window.location.href = route('ordenes-compras.create'))}
                                className="h-9 gap-1.5 bg-blue-600 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
                            >
                                <Plus size={16} className="mr-2 h-4 w-4" />
                                Nueva Orden
                            </Button>
                        )}
                    </div>
                </div>
                 <div className="mt-4">
                    <DataTable
                        data={ordenes_compras}
                        columns={columns}
                        searchPlaceholder="Buscar Orden de Compra ..."
                    />
                 </div>
            </div>
        </AppLayout>
    );
}