// components/recepcion-header.tsx

import { Button } from "@/components/ui/button";
import { Check, X, Pencil } from "lucide-react";
import { RecepcionTransferencia } from "../../types/transferencia-recepcion";

interface Props {
    transferencia: RecepcionTransferencia;
    editMode: boolean;
    isSubmitting: boolean;
    onToggleEdit: () => void;
    onConfirmar: () => void;
    onCancelar: () => void;  // ← Asegurar que existe
}

export function RecepcionHeader({
    transferencia,
    editMode,
    isSubmitting,
    onToggleEdit,
    onConfirmar,
    onCancelar,
}: Props) {
    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    Recepción de Transferencia
                </h1>
                <p className="text-muted-foreground">
                    Código: {transferencia.codigo_transferencia}
                </p>
            </div>

            <div className="flex gap-2">
                <Button variant="outline" onClick={onToggleEdit}>
                    <Pencil className="h-4 w-4 mr-2" />
                    {editMode ? "Bloquear" : "Editar"}
                </Button>

                <Button variant="outline" onClick={onCancelar} disabled={isSubmitting}>
                    <X className="h-4 w-4 mr-2" />
                    Cancelar
                </Button>

                <Button onClick={onConfirmar} disabled={isSubmitting}>
                    <Check className="h-4 w-4 mr-2" />
                    {isSubmitting ? "Procesando..." : "Confirmar Recepción"}
                </Button>
            </div>
        </div>
    );
}