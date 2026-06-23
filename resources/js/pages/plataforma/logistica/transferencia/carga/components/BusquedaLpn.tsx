import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
    codigoLpn: string;
    setCodigoLpn: (value: string) => void;
    onBuscar: () => void;
    onEscanear: () => void;
    loading: boolean;
    error?: string | null;
}

export default function BusquedaLpn({
    codigoLpn,
    setCodigoLpn,
    onBuscar,
    onEscanear,
    loading,
    error,
}: Props) {
    return (
        <div className="space-y-3">
            <div className="flex gap-2">
                <Input
                    value={codigoLpn}
                    onChange={(e) =>
                        setCodigoLpn(e.target.value)
                    }
                    placeholder="Ingrese o escanee LPN"
                />

                <Button
                    variant="outline"
                    onClick={onEscanear}
                >
                    Escanear
                </Button>

                <Button onClick={onBuscar}>
                    Buscar
                </Button>
            </div>

            {loading && (
                <div className="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-600">
                    Buscando LPN...
                </div>
            )}

            {error && (
                <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                    {error}
                </div>
            )}
        </div>
    );
}