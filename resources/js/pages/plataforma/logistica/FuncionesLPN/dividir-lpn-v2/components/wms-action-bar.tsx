import { Loader2, Split } from "lucide-react";

interface Props {
    processing: boolean;
    disabled: boolean;

    cantidadTotalDividir: number;

    onSubmit: (
        e: React.FormEvent
    ) => void;

    onReset: () => void;
}

export function WmsActionBar({
    processing,
    disabled,
    cantidadTotalDividir,
    onSubmit,
    onReset,
}: Props) {
    return (
        <div className="rounded-2xl border bg-card p-5">
            <div className="flex flex-col md:flex-row gap-3">
                <button
                    type="button"
                    onClick={onReset}
                    className="h-12 px-5 rounded-xl border"
                >
                    Cancelar operación
                </button>

                <button
                    disabled={disabled}
                    onClick={onSubmit}
                    className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {processing ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Procesando...
                        </>
                    ) : (
                        <>
                            <Split className="h-4 w-4" />
                            Dividir {cantidadTotalDividir} unidades
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}