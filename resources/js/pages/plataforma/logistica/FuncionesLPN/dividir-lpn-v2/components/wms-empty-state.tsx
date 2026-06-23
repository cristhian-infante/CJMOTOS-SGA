import { ScanBarcode } from "lucide-react";

interface Props {
    onScan: () => void;
}

export function WmsEmptyState({ onScan }: Props) {
    return (
        <div className="rounded-xl md:rounded-3xl border bg-card py-8 md:py-20">
            <div className="mx-auto max-w-md text-center px-4">
                <div className="mx-auto mb-4 md:mb-6 h-16 w-16 md:h-24 md:w-24 rounded-full bg-primary/10 flex items-center justify-center">
                    <ScanBarcode className="h-7 w-7 md:h-10 md:w-10 text-primary" />
                </div>

                <h2 className="text-lg md:text-2xl font-bold">
                    Escanee un LPN
                </h2>

                <p className="mt-1 md:mt-2 text-xs md:text-sm text-muted-foreground">
                    Comience la operación escaneando el LPN origen.
                </p>

                <button
                    onClick={onScan}
                    className="mt-4 md:mt-6 h-10 md:h-12 px-6 md:px-8 rounded-lg md:rounded-xl bg-primary text-primary-foreground text-sm md:text-base"
                >
                    Escanear LPN Origen
                </button>
            </div>
        </div>
    );
}