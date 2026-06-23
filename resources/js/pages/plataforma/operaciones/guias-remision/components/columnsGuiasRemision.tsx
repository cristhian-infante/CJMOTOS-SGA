// columnsGuiasRemision.tsx
import { ChevronRight, Printer, Eye, MoreHorizontal } from "lucide-react";
import { GuiasRemision } from "../type";
import { ColumnDef } from "@tanstack/react-table";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

export function ColumnsGuiasRemision(): ColumnDef<GuiasRemision>[] {
    const imprimirGuia = (id: number) => {
        const url = `/operaciones/guias-remision/${id}/imprimir?print=1`;
        window.open(url, '_blank');
    }

    const visualizarGuia = (id: number) => {
        const url = `/operaciones/guias-remision/${id}/visualizar`;
        window.open(url, '_blank');
    }

    const getEstadoBadge = (estado: string) => {
        const estados = {
            'ACEPTADO': { variant: 'default', label: 'Aceptado', className: 'bg-green-500 hover:bg-green-600' },
            'RECHAZADO': { variant: 'destructive', label: 'Rechazado', className: 'bg-red-500 hover:bg-red-600' },
            'PENDIENTE': { variant: 'secondary', label: 'Pendiente', className: 'bg-yellow-500 text-white hover:bg-yellow-600' },
            'ANULADO': { variant: 'outline', label: 'Anulado', className: 'border-gray-300 text-gray-600' }
        };
        const config = estados[estado as keyof typeof estados] || estados.PENDIENTE;
        
        return (
            <Badge variant={config.variant as any} className={cn("font-medium", config.className)}>
                {config.label}
            </Badge>
        );
    };

    return [
        {
            id: 'expander',
            header: () => null,
            cell: ({ row }) => {
                const [isExpanded, setIsExpanded] = useState(row.getIsExpanded());
                
                useEffect(() => {
                    setIsExpanded(row.getIsExpanded());
                }, [row.getIsExpanded()]);
                
                return (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            row.toggleExpanded();
                            setTimeout(() => {
                                setIsExpanded(row.getIsExpanded());
                            }, 10);
                        }}
                        className="rounded-md p-1 transition-all duration-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    >
                        <ChevronRight
                            size={18}
                            className={cn(
                                'transition-transform duration-200',
                                isExpanded ? 'rotate-90 text-blue-600' : 'text-zinc-400'
                            )}
                        />
                    </button>
                );
            },
        },
        {
            accessorKey: "serie",
            header: ({ column }) => (
                <div className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Serie
                </div>
            ),
            cell: ({ row }) => (
                <div className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {row.original.serie}
                </div>
            ),
        },
        {
            accessorKey: "numero",
            header: ({ column }) => (
                <div className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Número
                </div>
            ),
            cell: ({ row }) => (
                <div className="font-mono text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    {row.original.numero}
                </div>
            ),
        },
        {
            accessorKey: "fecha_emision",
            header: ({ column }) => (
                <div className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Fecha Emisión
                </div>
            ),
            cell: ({ row }) => {
                const fecha = new Date(row.original.fecha_emision);
                return (
                    <div className="text-sm text-zinc-700 dark:text-zinc-300">
                        {fecha.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </div>
                );
            },
        },
        {
            accessorKey: "transportista_razon_social",
            header: ({ column }) => (
                <div className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Transportista
                </div>
            ),
            cell: ({ row }) => (
                <div className="max-w-[200px] truncate text-sm font-medium text-zinc-700 dark:text-zinc-300" title={row.original.transportista_razon_social}>
                    {row.original.transportista_razon_social}
                </div>
            ),
        },
        {
            accessorKey: "vehiculo_placa",
            header: ({ column }) => (
                <div className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Placa
                </div>
            ),
            cell: ({ row }) => (
                <div className="font-mono text-sm font-semibold uppercase text-zinc-700 dark:text-zinc-300">
                    {row.original.vehiculo_placa}
                </div>
            ),
        },
        {
            accessorKey: "estado_sunat",
            header: ({ column }) => (
                <div className="flex items-center gap-1 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Estado
                </div>
            ),
            cell: ({ row }) => getEstadoBadge(row.original.estado_sunat),
        },
        {
            id: "actions",
            header: ({ column }) => (
                <div className="text-right text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Acciones
                </div>
            ),
            cell: ({ row }) => {
                const isAprobada = row.original.estado_sunat === 'ACEPTADO';
                
                if (!isAprobada) {
                    return null; // No mostrar nada si no está aprobada
                }
                
                return (
                    <div className="flex items-center justify-end gap-1">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                                >
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => visualizarGuia(row.original.id)} className="cursor-pointer">
                                    <Eye className="mr-2 h-4 w-4" />
                                    Ver Guía
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => imprimirGuia(row.original.id)} className="cursor-pointer">
                                    <Printer className="mr-2 h-4 w-4" />
                                    Imprimir Guía
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            }
        }
    ];
}