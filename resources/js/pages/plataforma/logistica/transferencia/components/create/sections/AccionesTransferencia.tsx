import { Button } from "@/components/ui/button";

interface Props {
    isSubmitting: boolean;
    onCancel: () => void;
    submitText?: string;
}

export default function AccionesTransferencia({
    isSubmitting,
    onCancel,
    submitText = "Registrar",
}: Props) {
    return (
        <div className="flex justify-end gap-3">
            <Button
                type="button"
                variant="outline"
                onClick={onCancel}
            >
                Cancelar
            </Button>

            <Button
                type="submit"
                disabled={isSubmitting}
            >
                {isSubmitting ? "Guardando..." : submitText}
            </Button>
        </div>
    );
}