import { Search, ScanBarcode, MapPin } from "lucide-react";

interface Props {
    onScanUbicacion: () => void;
    onScanLpn: () => void;
}

export function WmsEmptyState({ onScanUbicacion, onScanLpn }: Props) {
    return (
        <div className="rounded-xl md:rounded-3xl border bg-card py-8 md:py-20">
            <div className="mx-auto max-w-md text-center px-4">
                <div className="mx-auto mb-4 md:mb-6 h-16 w-16 md:h-24 md:w-24 rounded-full bg-primary/10 flex items-center justify-center">
                    <Search className="h-7 w-7 md:h-10 md:w-10 text-primary" />
                </div>

                <h2 className="text-lg md:text-2xl font-bold">
                    Selecciona una ubicación o LPN
                </h2>

                <p className="mt-1 md:mt-2 text-xs md:text-sm text-muted-foreground">
                    Escanea el código de una ubicación para ver sus LPNs, o escanea directamente un LPN origen
                </p>

                <div className="mt-4 md:mt-6 flex flex-row gap-3 justify-center">
                    <button
                        onClick={onScanUbicacion}
                        className="inline-flex items-center gap-2 h-10 md:h-12 px-4 md:px-6 rounded-lg md:rounded-xl bg-primary text-primary-foreground text-sm md:text-base"
                    >
                        <MapPin size={16} className="md:w-[18px] md:h-[18px]" />
                        Escanear Ubicación
                    </button>
                    <button
                        onClick={onScanLpn}
                        className="inline-flex items-center gap-2 h-10 md:h-12 px-4 md:px-6 rounded-lg md:rounded-xl bg-primary text-primary-foreground text-sm md:text-base"
                    >
                        <ScanBarcode size={16} className="md:w-[18px] md:h-[18px]" />
                        Escanear LPN
                    </button>
                </div>
            </div>
        </div>
    );
}