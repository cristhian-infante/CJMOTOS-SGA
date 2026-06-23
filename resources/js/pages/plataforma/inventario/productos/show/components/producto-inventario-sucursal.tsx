// producto-inventario-sucursal.tsx (con mejor diseño)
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

import { Button } from "@/components/ui/button";
import { Building2, Eye, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Props {
    sucursales: any[];
    sucursalSeleccionada: string;
    setSucursalSeleccionada: (value: string) => void;
    stockSucursal: number;
    nombreSucursal: string;
    onVerDetalle: () => void;
}

export default function ProductoInventarioSucursal({
    sucursales,
    sucursalSeleccionada,
    setSucursalSeleccionada,
    stockSucursal,
    nombreSucursal,
    onVerDetalle,
}: Props) {
    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                    Inventario por Sucursal
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
                {/* Selector de sucursal */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-medium">Seleccionar sucursal</p>
                        <p className="text-xs text-muted-foreground">
                            Elige una sucursal para ver su inventario
                        </p>
                    </div>
                    <Select
                        value={sucursalSeleccionada}
                        onValueChange={setSucursalSeleccionada}
                    >
                        <SelectTrigger className="w-full sm:w-[280px]">
                            <SelectValue placeholder="Seleccionar sucursal" />
                        </SelectTrigger>
                        <SelectContent>
                            {sucursales.map((sucursal) => (
                                <SelectItem
                                    key={sucursal.id}
                                    value={String(sucursal.id)}
                                >
                                    <span className="flex items-center justify-between w-full">
                                        {sucursal.nombre}
                                        <Badge variant="secondary" className="ml-2">
                                            {sucursal.stock}
                                        </Badge>
                                    </span>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Tarjeta de stock */}
                <div className="rounded-xl border bg-gradient-to-br from-muted/20 to-muted/5 p-6">
                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="rounded-xl bg-primary/10 p-3">
                                <Building2 className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                                    Sucursal seleccionada
                                </p>
                                <p className="text-xl font-bold">{nombreSucursal}</p>
                            </div>
                        </div>

                        <div className="text-center md:text-right">
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">
                                Stock disponible
                            </p>
                            <p className="text-4xl font-bold text-primary">{stockSucursal}</p>
                            <p className="text-xs text-muted-foreground">unidades</p>
                        </div>

                        <Button
                            onClick={onVerDetalle}
                            disabled={stockSucursal === 0}
                            className="gap-2"
                        >
                            <Eye className="h-4 w-4" />
                            Ver detalle de unidades
                        </Button>
                    </div>
                </div>

                {/* Mensaje cuando no hay stock */}
                {stockSucursal === 0 && (
                    <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-center">
                        <Package className="mx-auto h-8 w-8 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">
                            No hay stock disponible en esta sucursal
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}