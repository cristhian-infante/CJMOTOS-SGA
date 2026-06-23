import { BreadcrumbItem } from "@/types";
import { useEffect, useMemo } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { toast } from "sonner";
import AppLayout from "@/layouts/app-layout";
import { DataTable } from "@/components/data-table";
import { usePermission } from "@/hooks/usePermission";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { TransferenciasPageProps } from "./types/transferencia";
import { ColumnsTransferencias } from "./components/dataTable/ColumnsTransferencias";

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Panel de Control', href: route('dashboard') },
    { title: 'Operaciones', href: '#' },
    { title: 'Transferencias', href: route('transferencias.index') },
];

interface Props extends TransferenciasPageProps { }

export default function IndexTransferencias({ transferencia, user_sucursal_id, can_view_all }: Props) {
    const { flash } = usePage().props as { flash?: { success?: string; error?: string } };

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
        }
        if (flash?.error) {
            toast.error(flash.error);
        }
    }, [flash]);

    // ✅ CORREGIDO: Pasar las props a ColumnsTransferencias
    const columns = useMemo(() => ColumnsTransferencias({
        user_sucursal_id: user_sucursal_id ?? null,
        can_view_all: can_view_all ?? false
    }), [user_sucursal_id, can_view_all]);

    const Perms = usePermission();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transferencias" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Transferencias</h2>
                        <p className="text-sm text-zinc-500 dark:text-zinc-400">Gestión de transferencias del sistema.</p>
                    </div>
                    {Perms.hasPerm('transferencias.create') && (
                        <Button
                            className="h-9 gap-1.5 bg-blue-600 font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
                            onClick={() => router.get(route('transferencias.create'))}
                        >
                            <Plus className="h-4 w-4" />
                            Nueva Transferencia
                        </Button>
                    )}
                </div>
                <div className="h-full flex-1 overflow-hidden">
                    <DataTable
                        columns={columns}
                        data={transferencia}
                        searchPlaceholder="Buscar transferencias..."
                    />
                </div>
            </div>
        </AppLayout>
    );
}