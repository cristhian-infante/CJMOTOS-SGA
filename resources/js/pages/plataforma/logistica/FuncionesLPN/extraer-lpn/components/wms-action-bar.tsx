import { Loader2, PackageOpen } from "lucide-react";

interface Props {
    processing: boolean;
    disabled: boolean;
    cantidadTotalExtraer: number;
    esExtraccionTotal: boolean;
    onSubmit: (e: React.FormEvent) => void;
    onReset: () => void;
}

export function WmsActionBar({
    processing,
    disabled,
    cantidadTotalExtraer,
    esExtraccionTotal,
    onSubmit,
    onReset,
}: Props) {
    return (
        <div className="rounded-xl md:rounded-2xl border bg-card p-3 md:p-5">
            <div className="flex flex-col sm:flex-row gap-3">
                <button
                    type="button"
                    onClick={onReset}
                    className="h-10 md:h-12 px-4 md:px-5 rounded-lg md:rounded-xl border text-sm md:text-base order-2 sm:order-1"
                >
                    Cancelar operación
                </button>

                <button
                    disabled={disabled}
                    onClick={onSubmit}
                    className="flex-1 h-10 md:h-12 rounded-lg md:rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50 text-sm md:text-base order-1 sm:order-2"
                >
                    {processing ? (
                        <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Procesando...
                        </>
                    ) : (
                        <>
                            <PackageOpen className="h-4 w-4" />
                            {esExtraccionTotal
                                ? `Extraer ${cantidadTotalExtraer} unidades (Total)`
                                : `Mover ${cantidadTotalExtraer} unidades`}
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}