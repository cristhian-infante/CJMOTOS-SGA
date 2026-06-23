import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Package, Send } from "lucide-react";

interface Props {
    tipoSolicitud: "ENVIO" | "SOLICITUD";
    onChange: (tipo: "ENVIO" | "SOLICITUD") => void;
    disabled?: boolean;
}

export default function TipoOperacionSection({
    tipoSolicitud,
    onChange,
    disabled = false,
}: Props) {
    return (
        <Card>
            <CardContent className="p-6">
                <div className="flex flex-wrap gap-4">
                    <Button
                        type="button"
                        variant={tipoSolicitud === "SOLICITUD" ? "default" : "outline"}
                        onClick={() => onChange("SOLICITUD")}
                        disabled={disabled}
                    >
                        <Package className="mr-2 h-4 w-4" />
                        Solicitar Stock
                    </Button>

                    <Button
                        type="button"
                        variant={tipoSolicitud === "ENVIO" ? "default" : "outline"}
                        onClick={() => onChange("ENVIO")}
                        disabled={disabled}
                    >
                        <Send className="mr-2 h-4 w-4" />
                        Enviar Stock
                    </Button>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                    {tipoSolicitud === "SOLICITUD"
                        ? "Solicita inventario a otra sucursal para cubrir necesidades de stock."
                        : "Genera una transferencia directa de inventario entre sucursales."}
                </p>
            </CardContent>
        </Card>
    );
}