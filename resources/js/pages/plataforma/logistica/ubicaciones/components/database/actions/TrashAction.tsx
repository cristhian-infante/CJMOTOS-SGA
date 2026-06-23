import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, RotateCcw, Trash2 } from "lucide-react";
import { Ubicaciones } from "../../../types";
import { Row } from "@tanstack/react-table";
import { usePerms } from "../../../hooks/permisos";

interface TrashActionProps {
    row: Row<Ubicaciones>;
    onRestore: (ubicacion: Ubicaciones) => void;
    onForceDelete: (ubicacion: Ubicaciones) => void;
}

export const TrashAction = ({
    row,
    onRestore,
    onForceDelete
}: TrashActionProps) => {
    const perms = usePerms();
    const ubicacion = row.original;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    className="h-8 w-8 p-0"
                    title="Más acciones"
                >
                    <span className="sr-only">Abrir menú</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                <DropdownMenuSeparator />

                {perms.restoreUbicaciones && (
                    <DropdownMenuItem
                        onClick={() => onRestore(ubicacion)}
                        className="text-green-600 dark:text-green-400"
                    >
                        <RotateCcw className="mr-2 h-4 w-4" />
                        Restablecer
                    </DropdownMenuItem>
                )}

                {perms.forceDeleteUbicaciones && (
                    <DropdownMenuItem
                        onClick={() => onForceDelete(ubicacion)}
                        className="text-red-600 dark:text-red-400"
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar permanentemente
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};