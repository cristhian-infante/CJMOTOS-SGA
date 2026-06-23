import { useState } from "react";

import { Button } from "@/components/ui/button";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import {
    MapPin,
    Eye,
} from "lucide-react";

interface Props {
    sucursales: any[];
    sucursalActualId: number;
    onVerDetalle: (id: number) => void;
}

export default function ProductoInventario({
    sucursales,
    sucursalActualId,
    onVerDetalle,
}: Props) {

    const [sucursalSeleccionada, setSucursalSeleccionada] =
        useState(
            sucursalActualId.toString()
        );

    const sucursalActual =
        sucursales.find(
            s => s.id.toString() === sucursalSeleccionada
        );

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Inventario por Sucursal
                </CardTitle>
            </CardHeader>

            <CardContent>

                <div className="mb-6">
                    <Select
                        value={sucursalSeleccionada}
                        onValueChange={
                            setSucursalSeleccionada
                        }
                    >
                        <SelectTrigger className="w-[350px]">
                            <SelectValue />
                        </SelectTrigger>

                        <SelectContent>
                            {sucursales.map((sucursal) => (
                                <SelectItem
                                    key={sucursal.id}
                                    value={
                                        sucursal.id.toString()
                                    }
                                >
                                    {sucursal.nombre}
                                    {" "}
                                    ({sucursal.stock})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="rounded-xl border p-6">

                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                        <div className="flex items-center gap-3">
                            <MapPin className="h-5 w-5 text-muted-foreground" />

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Sucursal
                                </p>

                                <p className="font-semibold">
                                    {sucursalActual?.nombre}
                                </p>
                            </div>
                        </div>

                        <div>
                            <p className="text-xs text-muted-foreground">
                                Stock Disponible
                            </p>

                            <p className="text-3xl font-bold">
                                {sucursalActual?.stock ?? 0}
                            </p>
                        </div>

                        <Button
                            disabled={
                                (sucursalActual?.stock ?? 0) === 0
                            }
                            onClick={() =>
                                onVerDetalle(
                                    Number(
                                        sucursalSeleccionada
                                    )
                                )
                            }
                        >
                            <Eye className="mr-2 h-4 w-4" />
                            Ver Detalle
                        </Button>

                    </div>

                </div>

            </CardContent>
        </Card>
    );
}