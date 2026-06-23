import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { MoreHorizontal, SquarePen, Trash2, Printer, CheckCircle, XCircle } from "lucide-react";
import { Ubicaciones } from "../../../types";
import { Row } from "@tanstack/react-table";
import { usePerms } from "../../../hooks/permisos";

interface IndexActionProps {
    row: Row<Ubicaciones>;
    onEdit: (ubicacion: Ubicaciones) => void;
    onToggleStatus: (ubicacion: Ubicaciones) => void;
    onDelete: (ubicacion: Ubicaciones) => void;
    onPrintBarcode: (ubicacion: Ubicaciones) => void;
}

export const IndexAction = ({
    row,
    onEdit,
    onToggleStatus,
    onDelete,
    onPrintBarcode
}: IndexActionProps) => {
    const perms = usePerms();
    const ubicacion = row.original;

    // 🔥 Determinar si está LIBRE u OCUPADO
    const estaLibre = ubicacion.estado === 'LIBRE';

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

                {perms.editUbicaciones && (
                    <DropdownMenuItem
                        onClick={() => onEdit(ubicacion)}
                        className="text-blue-600 dark:text-blue-400"
                    >
                        <SquarePen className="mr-2 h-4 w-4" />
                        Editar
                    </DropdownMenuItem>
                )}

                {/* Imprimir código siempre disponible */}
                <DropdownMenuItem
                    onClick={() => onPrintBarcode(ubicacion)}
                    className="text-purple-600 dark:text-purple-400"
                >
                    <Printer className="mr-2 h-4 w-4" />
                    Imprimir código de Barras
                </DropdownMenuItem>

                {/* 🔥 CORREGIDO: Botón para cambiar entre LIBRE y OCUPADO */}
                {perms.updateUbicaciones && (
                    <DropdownMenuItem
                        onClick={() => onToggleStatus(ubicacion)}
                        className={cn(
                            estaLibre
                                ? "text-orange-600 dark:text-orange-400"
                                : "text-green-600 dark:text-green-400"
                        )}
                    >
                        {estaLibre ? (
                            <>
                                <XCircle className="mr-2 h-4 w-4" />
                                Marcar como Ocupado
                            </>
                        ) : (
                            <>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Marcar como Libre
                            </>
                        )}
                    </DropdownMenuItem>
                )}

                {perms.deleteUbicaciones && (
                    <DropdownMenuItem
                        onClick={() => onDelete(ubicacion)}
                        className="text-red-600 dark:text-red-400"
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Eliminar
                    </DropdownMenuItem>
                )}

            </DropdownMenuContent>
        </DropdownMenu>
    );
};