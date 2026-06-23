// columns/spare-columns.tsx
import { useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

interface UnidadRepuesto {
    id: number;
    lpn: string;
    ubicacion: string;
    cantidad: number;
    lote: string;
}

export function useSpareColumns() {
    return useMemo<ColumnDef<UnidadRepuesto>[]>(() => [
        {
            accessorKey: "lpn",
            header: "LPN",
            cell: ({ row }) => (
                <span className="font-mono text-xs font-medium">
                    {row.original.lpn || "-"}
                </span>
            ),
        },
        {
            accessorKey: "ubicacion",
            header: "Ubicación",
            cell: ({ row }) => (
                <span className="font-mono text-xs">
                    {row.original.ubicacion || "-"}
                </span>
            ),
        },
        {
            accessorKey: "cantidad",
            header: "Cantidad",
            cell: ({ row }) => (
                <Badge variant="secondary" className="font-bold">
                    {row.original.cantidad || 1} unidades
                </Badge>
            ),
        },
        {
            accessorKey: "lote",
            header: "Lote",
            cell: ({ row }) => (
                <span className="font-mono text-xs">
                    {row.original.lote || "-"}
                </span>
            ),
        },
    ], []);
}