import { Row } from "@tanstack/react-table";
import { LPNs_CTNs } from "../types";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Barcode, Eye, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { router } from "@inertiajs/react";
import { usePermission } from "@/hooks/usePermission";

interface ColumnsActionProps {
    row: Row<LPNs_CTNs>;
    onPrintLabel: (lpn: LPNs_CTNs) => void;
}

export const ColumnsAction = ({ row, onPrintLabel }: ColumnsActionProps) => {
    const lpn = row.original;
    const perm = usePermission();
    const detail = perm.hasPerm('contenedores-lpn.show');
    const onViewDetail = () => {
        router.get(route('contenedores-lpn.detalle', { lpn: lpn.codigo_lpn }));
    };
    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0 text-zinc-400 hover:bg-zinc-800 hover:text-white">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56 border-zinc-800 bg-zinc-950 text-white shadow-2xl">
                <DropdownMenuLabel className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase">Acciones</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-zinc-800" />

                <DropdownMenuItem
                    onClick={() => onPrintLabel(lpn)}
                    className="cursor-pointer focus:bg-zinc-900 gap-2"
                >
                    <Barcode className="h-4 w-4 text-blue-500" />
                    <span>Imprimir Etiqueta</span>
                </DropdownMenuItem>
                {detail && (
                    <DropdownMenuItem
                        onClick={() => onViewDetail()}
                        className="cursor-pointer focus:bg-zinc-900 gap-2">
                        <Eye className="h-4 w-4 text-blue-500" />
                        <span>Ver Detalle</span>
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};