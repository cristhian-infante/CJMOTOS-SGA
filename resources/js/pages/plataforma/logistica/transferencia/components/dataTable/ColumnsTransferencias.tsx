import { ColumnDef } from "@tanstack/react-table";
import { router } from "@inertiajs/react";
import { ArrowUpDown, Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { Transferencia } from "../../types/transferencia";
import { ColumnsAction } from "./ColumnsAction";

interface ColumnsTransferenciasProps {
    user_sucursal_id: number | null;
    can_view_all: boolean;
}

const estadoColor = (estado: string) => {
    switch (estado) {
        case "pendiente":
            return "bg-yellow-100 text-yellow-800";
        case "aprobado":
            return "bg-emerald-100 text-emerald-800";
        case "en_picking":
            return "bg-blue-100 text-blue-800";
        case "cargado":
            return "bg-indigo-100 text-indigo-800";
        case "en_ruta":
            return "bg-orange-100 text-orange-800";
        case "en_recepcion":
            return "bg-teal-100 text-teal-800";
        case "recibido":
            return "bg-green-100 text-green-800";
        case "cancelado":
            return "bg-red-100 text-red-800";
        default:
            return "bg-gray-100 text-gray-800";
    }
};

const getEstadoLabel = (estado: string) => {
    const labels: Record<string, string> = {
        pendiente: "Pendiente",
        aprobado: "Aprobado",
        en_picking: "En Picking",
        cargado: "Cargado",
        en_ruta: "En Ruta",
        en_recepcion: "En Recepción",
        recibido: "Recibido",
        cancelado: "Cancelado",
    };
    return labels[estado] || estado;
};

const SortableHeader = ({ column, children }: { column: any; children: React.ReactNode }) => {
    return (
        <button
            onClick={() => column.toggleSorting()}
            className="flex items-center gap-1 hover:text-foreground"
        >
            {children}
            <ArrowUpDown className="h-3 w-3" />
        </button>
    );
};

const formatDate = (date: string | null | undefined): string => {
    if (!date) return "—";
    try {
        return new Date(date).toLocaleDateString("es-ES");
    } catch {
        return "—";
    }
};

export const ColumnsTransferencias = ({ user_sucursal_id, can_view_all }: ColumnsTransferenciasProps): ColumnDef<Transferencia>[] => [
    {
        accessorKey: "codigo_transferencia",
        header: ({ column }) => <SortableHeader column={column}>CÓDIGO</SortableHeader>,
        cell: ({ row }) => {
            const handleClick = () => {
                router.get(route("transferencias.show", { codigo_transferencia: row.original.codigo_transferencia }));
            };
            return (
                <Button variant="link" onClick={handleClick} className="h-auto p-0 font-mono">
                    {row.original.codigo_transferencia}
                </Button>
            );
        },
    },

    {
        accessorKey: "tipo_solicitud",
        header: "Tipo",
        cell: ({ row }) => (
            <Badge variant={row.original.tipo_solicitud === "SOLICITUD" ? "secondary" : "default"}>
                {row.original.tipo_solicitud === "SOLICITUD" ? "Solicitud" : "Envío"}
            </Badge>
        ),
    },

    {
        id: "origen",
        header: ({ column }) => <SortableHeader column={column}>ORIGEN</SortableHeader>,
        cell: ({ row }) => {
            const t = row.original;
            if (t.tipo_solicitud === 'SOLICITUD') {
                return t.sucursal_solicitante?.nombre || "—";
            }
            return t.sucursal_con_stock?.nombre || "—";
        },
    },

    {
        id: "destino",
        header: ({ column }) => <SortableHeader column={column}>DESTINO</SortableHeader>,
        cell: ({ row }) => {
            const t = row.original;
            if (t.tipo_solicitud === 'SOLICITUD') {
                return t.sucursal_con_stock?.nombre || "—";
            }
            return t.sucursal_sin_stock?.nombre || "—";
        },
    },

    {
        id: "solicitante",
        header: ({ column }) => <SortableHeader column={column}>SOLICITANTE</SortableHeader>,
        cell: ({ row }) => {
            const t = row.original;
            if (t.tipo_solicitud === 'SOLICITUD' && t.sucursal_solicitante) {
                return t.sucursal_solicitante.nombre;
            }
            return "—";
        },
    },

    {
        accessorKey: "motivo",
        header: "Motivo",
        cell: ({ row }) => (
            <span className="capitalize">
                {row.original.motivo}
            </span>
        ),
    },

    {
        accessorKey: "estado",
        header: "Estado",
        cell: ({ row }) => (
            <Badge className={estadoColor(row.original.estado)}>
                {getEstadoLabel(row.original.estado)}
            </Badge>
        ),
    },

    {
        id: "fecha_solicitud",
        accessorKey: "fecha_solicitud",
        header: ({ column }) => <SortableHeader column={column}>Fecha Solicitud</SortableHeader>,
        cell: ({ row }) => formatDate(row.original.fecha_solicitud),
    },

    {
        id: "fecha_requerida",
        accessorKey: "fecha_requerida",
        header: ({ column }) => <SortableHeader column={column}>Fecha Requerida</SortableHeader>,
        cell: ({ row }) => formatDate(row.original.fecha_requerida),
    },

    {
        id: "items",
        header: "Items",
        cell: ({ row }) => (
            <span>
                {row.original.detalle_transferencia?.length || 0}
            </span>
        ),
    },

    {
        id: "acciones",
        header: "Acciones",
        cell: ({ row }) => (
            <ColumnsAction
                row={row}
                user_sucursal_id={user_sucursal_id}
                can_view_all={can_view_all}
            />
        ),
    },
];