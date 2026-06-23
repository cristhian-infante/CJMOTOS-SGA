import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { router } from "@inertiajs/react";
import { Check, Edit, FileText, List, MoreHorizontal, Package, PackageOpen, Truck, X, RefreshCw } from "lucide-react";
import { useConfirmStore } from "@/stores/useConfirmStore";
import { SheetGuiaRemision } from "../../guiaRemision/SheetGuiaRemision";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface ColumnsActionProps {
    row: any;
    user_sucursal_id: number | null;
    can_view_all: boolean;
}

export const ColumnsAction = ({ row, user_sucursal_id, can_view_all }: ColumnsActionProps) => {
    const transferencia = row.original;
    const confirm = useConfirmStore((state) => state.confirm);
    const [showGuiaSheet, setShowGuiaSheet] = useState(false);
    const [open, setOpen] = useState(false);
    const [accion, setAccion] = useState<"rechazar_solicitud" | "cancelar_transferencia" | null>(null);
    const [motivo, setMotivo] = useState("");

    const userSucursalId = user_sucursal_id;
    const isSuperAdmin = can_view_all;

    const isSucursalOrigen = transferencia.sucursal_con_stock_id === userSucursalId;
    const isSucursalDestino = transferencia.sucursal_sin_stock_id === userSucursalId;
    const isSucursalSolicitante = transferencia.sucursal_solicitante_id === userSucursalId;

    // Verificar si la transferencia tiene LPN asociado (para packing list)
    const tieneLPN = transferencia.detalle_transferencia?.some(
        (detalle: any) => detalle.contenedor_lpn_id !== null
    );

    // ========== FUNCIONES DE ACCIÓN ==========
    const EditarTransferencia = () => {
        router.get(route("transferencias.edit", { codigo_transferencia: transferencia.codigo_transferencia }));
    };

    const AprobarSolicitud = () => {
        confirm({
            title: "¿Está seguro de aprobar esta solicitud?",
            description: "Esta acción no se puede deshacer.",
            message: 'Una vez aprobada, se creará un envío automáticamente a "' + transferencia.sucursal_sin_stock?.nombre + '"',
            icon: 'info',
            onConfirm: () => {
                router.post(route("transferencias.aprobar_solicitud", { codigo_transferencia: transferencia.codigo_transferencia }));
            }
        });
    };

    const RechazarSolicitud = () => {
        setAccion("rechazar_solicitud");
        setMotivo("");
        setOpen(true);
    };

    const CancelarTransferencia = () => {
        setAccion("cancelar_transferencia");
        setMotivo("");
        setOpen(true);
    };

    const ConfirmarAccion = () => {
        if (!motivo.trim()) return;

        if (accion === "rechazar_solicitud") {
            router.post(
                route("transferencias.rechazar-solicitud", {
                    codigo_transferencia: transferencia.codigo_transferencia,
                }),
                { motivo_rechazo: motivo }
            );
        } else if (accion === "cancelar_transferencia") {
            router.post(
                route("transferencias.cancelar-transferencia", {
                    codigo_transferencia: transferencia.codigo_transferencia,
                }),
                { motivo_cancelacion: motivo }
            );
        }

        setOpen(false);
        setMotivo("");
        setAccion(null);
    };

    const CargarTransferencia = () => {
        confirm({
            title: "¿Está seguro de cargar esta transferencia?",
            description: "Esta acción no se puede deshacer.",
            message: 'Una vez cargada, se cambiará el estado a "En Picking".',
            icon: 'info',
            onConfirm: () => {
                router.get(route("transferencias.cargar_transferencia", { codigo_transferencia: transferencia.codigo_transferencia }));
            }
        });
    };

    // 👈 NUEVA FUNCIÓN: Continuar con la carga (cuando está en estado 'en_picking')
    const ContinuarCarga = () => {
        router.get(route("transferencias.cargar_transferencia", { codigo_transferencia: transferencia.codigo_transferencia }));
    };

    const EnviarTransferencia = () => {
        confirm({
            title: "¿Está seguro de enviar esta transferencia?",
            description: "Esta acción no se puede deshacer.",
            message: 'Una vez enviada, los productos se enviarán a la sucursal de destino.',
            icon: 'info',
            onConfirm: () => {
                router.post(route("transferencias.enviar_transferencia", { codigo_transferencia: transferencia.codigo_transferencia }));
            }
        });
    };

    const IniciarRecepcion = () => {
        confirm({
            title: "¿Está seguro de iniciar la recepción?",
            description: "Esta acción no se puede deshacer.",
            message: 'Se iniciará el proceso de recepción para esta transferencia.',
            icon: 'info',
            onConfirm: () => {
                router.post(route("transferencias.iniciar-recepcion", transferencia.codigo_transferencia));
            }
        });
    };

    const ContinuarRecepcion = () => {
        router.get(route("transferencias.recepcion", { codigo_transferencia: transferencia.codigo_transferencia }));
    };

    const GenerarGuiaRemision = () => {
        setShowGuiaSheet(true);
    };

    const GenerarPackingList = () => {
        window.open(route('transferencias.packing-list', {
            codigo_transferencia: transferencia.codigo_transferencia,
            print: 1
        }), '_blank');
    };

    // ========== LÓGICA DE VISIBILIDAD DE BOTONES ==========

    // 0. Editar (solo si está pendiente o aprobado, y es el creador o super admin)
    const showEditar = (transferencia.tipo_solicitud === 'SOLICITUD' && transferencia.estado === 'pendiente' && (isSucursalSolicitante || isSuperAdmin))
        || (transferencia.tipo_solicitud === 'ENVIO' && ['pendiente', 'aprobado'].includes(transferencia.estado) && (isSucursalOrigen || isSuperAdmin));

    // 1. Solicitudes pendientes
    const showAprobarRechazar = transferencia.tipo_solicitud === 'SOLICITUD'
        && transferencia.estado === 'pendiente'
        && (isSucursalOrigen || isSuperAdmin);

    // 2. Cancelar
    const showCancelar = (transferencia.tipo_solicitud === 'SOLICITUD' && transferencia.estado === 'pendiente' && (isSucursalSolicitante || isSuperAdmin))
        || (transferencia.tipo_solicitud === 'ENVIO' && ['pendiente', 'aprobado'].includes(transferencia.estado) && (isSucursalOrigen || isSuperAdmin));

    // 3. Cargar (solo cuando está aprobado)
    const showCargar = transferencia.tipo_solicitud === 'ENVIO'
        && transferencia.estado === 'aprobado'
        && (isSucursalOrigen || isSuperAdmin);

    // 3.5 👈 NUEVO: Continuar Carga (cuando está en estado 'en_picking' - carga interrumpida)
    const showContinuarCarga = transferencia.tipo_solicitud === 'ENVIO'
        && transferencia.estado === 'en_picking'
        && (isSucursalOrigen || isSuperAdmin);

    // 4. Enviar
    const showEnviar = transferencia.tipo_solicitud === 'ENVIO'
        && transferencia.estado === 'cargado'
        && (isSucursalOrigen || isSuperAdmin);

    // 5. Iniciar Recepción
    const showIniciarRecepcion = transferencia.tipo_solicitud === 'ENVIO'
        && transferencia.estado === 'en_ruta'
        && (isSucursalDestino || isSuperAdmin);

    // 6. Continuar Recepción
    const showContinuarRecepcion = transferencia.tipo_solicitud === 'ENVIO'
        && transferencia.estado === 'en_recepcion'
        && (isSucursalDestino || isSuperAdmin);

    // 7. Generar Guía
    const showGenerarGuia = transferencia.tipo_solicitud === 'ENVIO'
        && ['aprobado', 'cargado'].includes(transferencia.estado)
        && (isSucursalOrigen || isSuperAdmin);

    // 8. Packing List - SOLO si tiene LPN y no está en estado pendiente/aprobado/en_picking/cancelado
    const showPackingList = tieneLPN && !['pendiente', 'aprobado', 'en_picking', 'cancelado'].includes(transferencia.estado);

    // 9. Ver detalles (siempre visible)
    const showVerDetalle = true;

    const hasAnyAction = showEditar || showAprobarRechazar || showCancelar || showCargar || showContinuarCarga || showEnviar
        || showIniciarRecepcion || showContinuarRecepcion || showGenerarGuia || showPackingList || showVerDetalle;

    if (!hasAnyAction) {
        return null;
    }

    return (
        <>
            <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:bg-zinc-200 hover:text-accent-foreground">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-popover text-popover-foreground border-border p-2 rounded-lg shadow-md">

                    {/* Ver Detalle */}
                    <DropdownMenuItem
                        onClick={() => router.get(route("transferencias.show", { codigo_transferencia: transferencia.codigo_transferencia }))}
                        className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground"
                    >
                        <Package className="h-4 w-4 text-blue-500" />
                        <span>Ver Detalle</span>
                    </DropdownMenuItem>

                    {/* Editar Transferencia */}
                    {showEditar && (
                        <DropdownMenuItem onClick={EditarTransferencia} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <Edit className="h-4 w-4 text-amber-500" />
                            <span>Editar Transferencia</span>
                        </DropdownMenuItem>
                    )}

                    {/* Separador */}
                    <div className="my-1 h-px bg-zinc-200" />

                    {/* Aprobar Solicitud */}
                    {showAprobarRechazar && (
                        <DropdownMenuItem onClick={AprobarSolicitud} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <Check className="h-4 w-4 text-green-500" />
                            <span>Aprobar Solicitud</span>
                        </DropdownMenuItem>
                    )}

                    {/* Rechazar Solicitud */}
                    {showAprobarRechazar && (
                        <DropdownMenuItem onClick={RechazarSolicitud} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <X className="h-4 w-4 text-red-500" />
                            <span>Rechazar Solicitud</span>
                        </DropdownMenuItem>
                    )}

                    {/* Cancelar */}
                    {showCancelar && (
                        <DropdownMenuItem onClick={CancelarTransferencia} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <X className="h-4 w-4 text-red-500" />
                            <span>Cancelar Transferencia</span>
                        </DropdownMenuItem>
                    )}

                    {/* Cargar */}
                    {showCargar && (
                        <DropdownMenuItem onClick={CargarTransferencia} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <Package className="h-4 w-4 text-blue-500" />
                            <span>Cargar Transferencia</span>
                        </DropdownMenuItem>
                    )}

                    {/* 👈 NUEVO: Continuar Carga */}
                    {showContinuarCarga && (
                        <DropdownMenuItem onClick={ContinuarCarga} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <RefreshCw className="h-4 w-4 text-blue-500" />
                            <span>Continuar Carga</span>
                        </DropdownMenuItem>
                    )}

                    {/* Enviar */}
                    {showEnviar && (
                        <DropdownMenuItem onClick={EnviarTransferencia} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <Truck className="h-4 w-4 text-blue-500" />
                            <span>Enviar Transferencia</span>
                        </DropdownMenuItem>
                    )}

                    {/* Iniciar Recepción */}
                    {showIniciarRecepcion && (
                        <DropdownMenuItem onClick={IniciarRecepcion} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <PackageOpen className="h-4 w-4 text-green-500" />
                            <span>Iniciar Recepción</span>
                        </DropdownMenuItem>
                    )}

                    {/* Continuar Recepción */}
                    {showContinuarRecepcion && (
                        <DropdownMenuItem onClick={ContinuarRecepcion} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <PackageOpen className="h-4 w-4 text-green-500" />
                            <span>Continuar Recepción</span>
                        </DropdownMenuItem>
                    )}

                    {/* Generar Guía de Remisión */}
                    {showGenerarGuia && (
                        <DropdownMenuItem onClick={GenerarGuiaRemision} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <FileText className="h-4 w-4 text-indigo-500" />
                            <span>Generar Guía de Remisión</span>
                        </DropdownMenuItem>
                    )}

                    {/* Generar Packing List - Solo si tiene LPN */}
                    {showPackingList && (
                        <DropdownMenuItem onClick={GenerarPackingList} className="flex items-center gap-2 cursor-pointer hover:bg-zinc-200 hover:text-accent-foreground">
                            <List className="h-4 w-4 text-blue-500" />
                            <span>Generar Packing List</span>
                        </DropdownMenuItem>
                    )}

                </DropdownMenuContent>
            </DropdownMenu>

            <SheetGuiaRemision
                open={showGuiaSheet}
                onOpenChange={setShowGuiaSheet}
                transferencia={transferencia}
                onSuccess={() => router.reload()}
            />

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-red-600">
                            <X className="h-5 w-5" />
                            {accion === "rechazar_solicitud" ? "Rechazar solicitud" : "Cancelar transferencia"}
                        </DialogTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                            {accion === "rechazar_solicitud"
                                ? "¿Está seguro de rechazar esta solicitud?"
                                : "¿Está seguro de cancelar esta transferencia?"}
                        </p>
                    </DialogHeader>
                    <div className="space-y-4 mt-2">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">
                                {accion === "rechazar_solicitud" ? "Motivo del rechazo" : "Motivo de la cancelación"}
                                <span className="text-red-500">*</span>
                            </label>
                            <Textarea
                                value={motivo}
                                onChange={(e) => setMotivo(e.target.value)}
                                placeholder={accion === "rechazar_solicitud"
                                    ? "Escriba el motivo del rechazo..."
                                    : "Escriba el motivo de la cancelación..."}
                                className="min-h-[100px] resize-none"
                            />
                        </div>
                        <div className="flex justify-end gap-3">
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setOpen(false);
                                    setMotivo("");
                                    setAccion(null);
                                }}
                            >
                                Cerrar
                            </Button>
                            <Button
                                variant="destructive"
                                disabled={!motivo.trim()}
                                onClick={ConfirmarAccion}
                            >
                                Confirmar
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};