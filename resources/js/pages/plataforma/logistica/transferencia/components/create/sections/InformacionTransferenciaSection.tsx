import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Building2 } from "lucide-react";
import { Sucursal } from "../../../types/transferencia-create";


interface Props {
    sucursales: Sucursal[];
    userSucursalId: number;

    tipoSolicitud: "ENVIO" | "SOLICITUD";

    sucursalDestinoId: string;

    setSucursalDestinoId: (v: string) => void;

    motivo: string;

    setMotivo: (v: string) => void;

    observaciones: string;

    setObservaciones: (v: string) => void;

    fechaRequerida: string;

    setFechaRequerida: (v: string) => void;

    isEditing: boolean;
}

export default function InformacionTransferenciaSection({
    sucursales,
    userSucursalId,
    tipoSolicitud,
    sucursalDestinoId,
    setSucursalDestinoId,
    motivo,
    setMotivo,
    observaciones,
    setObservaciones,
    fechaRequerida,
    setFechaRequerida,
    isEditing,
}: Props) {
    const sucursalUsuario = sucursales.find(
        (s) => s.id === userSucursalId
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    Información General
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">

                    <div>
                        <Label>
                            {tipoSolicitud === "SOLICITUD"
                                ? "Sucursal Solicitante"
                                : "Sucursal Origen"}
                        </Label>

                        <Input
                            disabled
                            value={`${sucursalUsuario?.nombre} (${sucursalUsuario?.ciudad})`}
                        />
                    </div>

                    <div>
                        <Label>
                            {tipoSolicitud === "SOLICITUD"
                                ? "Sucursal Proveedora"
                                : "Sucursal Destino"}
                        </Label>

                        <Select
                            value={sucursalDestinoId}
                            onValueChange={setSucursalDestinoId}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccione sucursal" />
                            </SelectTrigger>

                            <SelectContent>
                                {sucursales
                                    .filter(
                                        (s) => s.id !== userSucursalId
                                    )
                                    .map((s) => (
                                        <SelectItem
                                            key={s.id}
                                            value={String(s.id)}
                                        >
                                            {s.nombre}
                                        </SelectItem>
                                    ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">

                    <div>
                        <Label>Motivo</Label>

                        <Select
                            value={motivo}
                            onValueChange={setMotivo}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>

                            <SelectContent>
                                <SelectItem value="reposicion">
                                    Reposición
                                </SelectItem>

                                <SelectItem value="venta">
                                    Venta
                                </SelectItem>

                                <SelectItem value="traslado">
                                    Traslado entre Sucursales
                                </SelectItem>

                                <SelectItem value="devolucion">
                                    Devolución
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {tipoSolicitud === "SOLICITUD" && (
                        <div>
                            <Label>Fecha Requerida</Label>

                            <Input
                                type="date"
                                value={fechaRequerida}
                                onChange={(e) =>
                                    setFechaRequerida(
                                        e.target.value
                                    )
                                }
                            />
                        </div>
                    )}
                </div>

                <div>
                    <Label>Observaciones</Label>

                    <Textarea
                        rows={4}
                        value={observaciones}
                        onChange={(e) =>
                            setObservaciones(e.target.value)
                        }
                    />
                </div>
            </CardContent>
        </Card>
    );
}