import { useState } from "react";
import { Row } from "@tanstack/react-table";
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Eye, MoreHorizontal, Pencil, Trash2, Truck, Package, Printer, FileUp, FileText, PackageCheck } from "lucide-react";
import { router } from "@inertiajs/react";
import { OrdenCompra } from "../types";
import { useConfirmStore } from "@/stores/useConfirmStore";
import { usePerms } from "../hooks/permisos";
import { toast } from "sonner";

export interface IndexActionProps {
    row: Row<OrdenCompra>;
}

export const IndexAction = ({ row }: IndexActionProps) => {
    const ordenCompra = row.original;
    const confirm = useConfirmStore((state) => state.confirm);
    const Perm = usePerms();

    // Estados de la orden de compra
    const isPending = ordenCompra.estado === "pendiente";
    const isConfirmed = ordenCompra.estado === "confirmado";
    const isInTransit = ordenCompra.estado === "en_transito";
    const isInReception = ordenCompra.estado === "en_recepcion";
    const isReceived = ordenCompra.estado === "recibido";
    const isReceivedPartial = ordenCompra.estado === "recibido_parcial";
    const isCancelled = ordenCompra.estado === "cancelado";

    const hasVehicles = ordenCompra.detalles_compra?.some(
        (detalle) => detalle.producto?.es_vehiculo === 1
    );

    // Calcular total de unidades y productos
    const totalUnidades = ordenCompra.detalles_compra?.reduce((sum, det) => sum + det.cantidad_pedida, 0) || 0;
    const totalProductos = ordenCompra.detalles_compra?.length || 0;

    // Navegación
    const viewDetail = () => {
        router.get(route('ordenes-compras.show', { numero_orden: ordenCompra.numero_orden }));
    };

    const viewProducts = () => {
        router.get(route('ordenes-compras.showProducts', { orden: ordenCompra.numero_orden }));
    };

    const editOC = () => {
        router.get(route('ordenes-compras.edit', { numero_orden: ordenCompra.numero_orden }));
    };

    // Confirmar y Enviar a Tránsito
    const handleSendToTransit = () => {
        const isConfirming = isPending;
        let title = '';
        let routeName = '';
        let confirmMessage = '';

        if (isConfirming) {
            title = 'Confirmar y enviar orden';
            routeName = 'ordenes-compras.confirmar-enviar';
            confirmMessage = `¿Estás seguro de confirmar y enviar la orden de compra ${ordenCompra.numero_orden} a tránsito?`;
        } else {
            title = 'Enviar orden a tránsito';
            routeName = 'ordenes-compras.send';
            confirmMessage = `¿Estás seguro de enviar la orden de compra ${ordenCompra.numero_orden} a tránsito?`;
        }

        confirm({
            icon: 'info',
            title: title,
            message: confirmMessage,
            description: 'Esta acción cambiará el estado de la orden a "En Tránsito" y permitirá iniciar su recepción en logística.',
            type: 'info',
            onConfirm: () => {
                router.post(route(routeName, { numero_orden: ordenCompra.numero_orden }), {}, { preserveScroll: true });
            },
        });
    };

    // Cancelar Orden de Compra
    const handleCancelOC = () => {
        confirm({
            icon: 'warning',
            title: 'Cancelar Orden de Compra',
            message: `¿Estás seguro de cancelar la orden ${ordenCompra.numero_orden}?`,
            description: 'Esta acción anulará la orden de compra y no se podrá revertir.',
            type: 'warning',
            onConfirm: () => {
                router.post(route('ordenes-compras.cancelar', { numero_orden: ordenCompra.numero_orden }), {}, { preserveScroll: true });
            },
        });
    };

    // Permisos y condiciones
    const showEditAction = isPending && Perm.editOrdenesCompra;
    const showSendAction = (isConfirmed || (isPending && !hasVehicles)) && Perm.cambiarEstadoOrdenesCompra;
    const showCancelAction = (isPending || isConfirmed || isInTransit || isInReception) && Perm.anularOrdenesCompra;
    const showCompletedMessage = isReceived || isReceivedPartial || isCancelled;
    const ShowImportVehicle = hasVehicles && Perm.importOrdenesCompra && !isInTransit && !isReceived && !isReceivedPartial && !isCancelled;

    const getCompletedText = () => {
        if (isReceived) return 'Orden recibida completamente';
        if (isReceivedPartial) return 'Recepción parcial';
        if (isCancelled) return 'Orden cancelada';
        return '';
    };

    const handleImportVehicle = () => {
        confirm({
            icon: 'info',
            title: 'Importar Vehículos',
            message: `¿Estás seguro de importar los vehículos de la orden ${ordenCompra.numero_orden}?`,
            description: 'Esta acción importará los vehículos de la orden y dara paso a ir a estar confirmada.',
            type: 'info',
            onConfirm: () => {
                router.get(route('ordenes-compras.importar-vehiculos', { numero_orden: ordenCompra.numero_orden }));
            },
        });
    };

    const viewReception = () => {
        confirm({
            icon: 'info',
            title: 'Iniciar Recepción de Mercadería',
            message: `¿Estás seguro de iniciar la recepción de mercadería de la orden ${ordenCompra.numero_orden}?`,
            description: 'Esta acción iniciará la recepción de mercadería de la orden y dara paso a recepcionar la mercadería.',
            type: 'info',
            onConfirm: () => {
                router.post(route('ordenes-compras.reception', { numero_orden: ordenCompra.numero_orden }));
            },
        });
    };

    // const handleReceptionComplete = () => {
    //     confirm({
    //         icon: 'info',
    //         title: 'Recepción Completa de Mercadería',
    //         message: `¿Estás seguro de recepcionar completamente la mercadería de la orden ${ordenCompra.numero_orden}?`,
    //         description: 'Esta acción completará la recepción de mercadería de la orden y dara paso a ir a estar recepcionada.',
    //         type: 'info',
    //         onConfirm: () => {
    //             router.post(route('ordenes-compras.reception-complete', { numero_orden: ordenCompra.numero_orden }));
    //         },
    //     });
    // };

    // const handleReceptionParcial = () => {
    //     confirm({
    //         icon: 'info',
    //         title: 'Recepción Parcial de Mercadería',
    //         message: `¿Estás seguro de recepcionar parcialmente la mercadería de la orden ${ordenCompra.numero_orden}?`,
    //         description: 'Esta acción recepcionará parcialmente la mercadería de la orden y dara paso a ir a estar recepcionada parcialmente.',
    //         type: 'info',
    //         onConfirm: () => {
    //             router.post(route('ordenes-compras.reception-partial', { numero_orden: ordenCompra.numero_orden }));
    //         },
    //     });
    // };

    const ImprimirPacking = () =>{
        const url = `/operaciones/ordenes-compras/${ordenCompra.numero_orden}/packing-list`;
        window.open(url, '_blank');
    }

    const UnidadesRecibidas = () => {
        router.get(route('ordenes-compras.unidades-recibidas', { numero_orden: ordenCompra.numero_orden }), {}, { preserveScroll: true });
    };

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                    <span className="sr-only">Abrir menú</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="w-56 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 shadow-lg rounded-md"
            >
                <DropdownMenuLabel className="text-gray-500 dark:text-gray-400 text-xs font-medium uppercase tracking-wider px-3 py-2">
                    Acciones
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-800" />

                <DropdownMenuItem
                    onClick={viewDetail}
                    className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                    <Eye className="mr-2 h-4 w-4 text-blue-500" />
                    <span>Ver detalles</span>
                </DropdownMenuItem>
                {isInTransit&&(<DropdownMenuItem
                    onClick={viewReception}
                    className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                    <Package className="mr-2 h-4 w-4 text-purple-500" />
                    <span>Recepción de mercancía</span>
                </DropdownMenuItem>)}
                {/* {isInReception&&(
                    <DropdownMenuItem
                        onClick={handleReceptionComplete}
                        className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <Package className="mr-2 h-4 w-4 text-purple-500" />
                        <span>Recepción Completa</span>
                    </DropdownMenuItem>
                    
                )} */}
                {isInReception&&(
                <DropdownMenuItem
                        onClick={() => {
                            router.get(route('ordenes-compras.validar-recepcion', { numero_orden: ordenCompra.numero_orden }));
                        }}
                        className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <Package className="mr-2 h-4 w-4 text-purple-500" />
                        <span>Validar Recepción</span>
                    </DropdownMenuItem>
                )}
                {/* {(isReceived || isReceivedPartial) && (
                    <DropdownMenuItem
                        onClick={UnidadesRecibidas}
                        className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <PackageCheck className="mr-2 h-4 w-4 text-green-500" />
                        <span>Unidades Recibidas</span>
                    </DropdownMenuItem>
                )} */}
                <DropdownMenuItem
                    onClick={viewProducts}
                    className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                    <Package className="mr-2 h-4 w-4 text-purple-500" />
                    <span>Ver productos</span>
                </DropdownMenuItem>

                {showEditAction && (
                    <DropdownMenuItem
                        onClick={editOC}
                        className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <Pencil className="mr-2 h-4 w-4 text-yellow-600" />
                        <span>Editar orden</span>
                    </DropdownMenuItem>
                )}
                {/** Importar vehiculos */}
                {ShowImportVehicle && (
                    <DropdownMenuItem
                        onClick={handleImportVehicle}
                        className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <FileUp className="mr-2 h-4 w-4 text-emerald-500" />
                        <span>Importar Vehículos</span>
                    </DropdownMenuItem>
                )}

                {!isPending&&(
                    <DropdownMenuItem
                        onClick={ImprimirPacking}
                        className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <FileText className="mr-2 h-4 w-4 text-emerald-500" />
                        <span>Imprimir Packing List</span>
                    </DropdownMenuItem>
                )}
                {showSendAction && (
                    <DropdownMenuItem
                        onClick={handleSendToTransit}
                        className="cursor-pointer px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <Truck className="mr-2 h-4 w-4 text-emerald-500" />
                        <span>Enviar a tránsito</span>
                    </DropdownMenuItem>
                )}

                {showCancelAction && (
                    <>
                        <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-800" />
                        <DropdownMenuItem
                            onClick={handleCancelOC}
                            className="cursor-pointer px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50"
                        >
                            <Trash2 className="mr-2 h-4 w-4 text-red-600" />
                            <span>Anular / Cancelar</span>
                        </DropdownMenuItem>
                    </>
                )}

                {showCompletedMessage && (
                    <>
                        <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-800" />
                        <div className="px-3 py-2 text-xs text-muted-foreground text-center italic">
                            {getCompletedText()}
                        </div>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};