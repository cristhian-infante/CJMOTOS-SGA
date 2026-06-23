// columns/vehicle-columns.tsx
import { useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

// Función para obtener color hex aproximado
function getColorHex(colorName: string): string {
    const colors: Record<string, string> = {
        "negro": "#000000",
        "blanco": "#FFFFFF",
        "rojo": "#FF0000",
        "azul": "#0000FF",
        "azul racing": "#0033CC",
        "verde": "#00FF00",
        "amarillo": "#FFFF00",
        "gris": "#808080",
        "gris mate": "#A0A0A0",
        "cian cyber": "#00FFFF",
        "naranja": "#FF6600",
        "naranja ktm": "#FF6600",
        "plateado": "#C0C0C0",
    };

    const key = colorName?.toLowerCase() || "";
    for (const [k, v] of Object.entries(colors)) {
        if (key.includes(k)) return v;
    }
    return "#6366F1";
}

interface UnidadVehiculo {
    id: number;
    lpn: string;
    ubicacion: string;
    color: string;
    chasis: string;
    motor: string;
    lote: string;
    anio?: string;
    estado?: string;
    llantas?: Array<{ cantidad: number; medida: string }>;
}

export function useVehicleColumns() {
    return useMemo<ColumnDef<UnidadVehiculo>[]>(() => [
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
            accessorKey: "color",
            header: "Color",
            cell: ({ row }) => {
                const color = row.original.color;
                return (
                    <div className="flex items-center gap-2">
                        {color && (
                            <span
                                className="h-3 w-3 rounded-full border shadow-sm"
                                style={{ backgroundColor: getColorHex(color) }}
                            />
                        )}
                        <span className="text-sm">{color || "-"}</span>
                    </div>
                );
            },
        },
        {
            accessorKey: "chasis",
            header: "VIN / Chasis",
            cell: ({ row }) => (
                <span className="font-mono text-xs">
                    {row.original.chasis || "-"}
                </span>
            ),
        },
        {
            accessorKey: "motor",
            header: "N° Motor",
            cell: ({ row }) => (
                <span className="font-mono text-xs">
                    {row.original.motor || "-"}
                </span>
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
        {
            accessorKey: "anio",
            header: "Año",
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground">
                    {row.original.anio || "-"}
                </span>
            ),
        },
        {
            accessorKey: "estado",
            header: "Estado",
            cell: ({ row }) => {
                const estado = row.original.estado || "disponible";
                const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
                    disponible: "default",
                    vendido: "secondary",
                    reservado: "outline",
                    en_transito: "secondary",
                };
                return (
                    <Badge variant={variants[estado] || "secondary"} className="capitalize">
                        {estado.replace("_", " ")}
                    </Badge>
                );
            },
        },
    ], []);
}