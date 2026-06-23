"use client";

import { Fragment, useState } from "react";
import {
    ChevronDown,
    ChevronRight,
    Package,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

interface UnidadFisica {
    id: number;
    nro_serie_chasis: string;
    nro_motor: string;
    color_nombre: string;
    selected?: boolean;
}

interface ProductoRecepcion {
    id: number;
    nombre: string;
    codigo_sku: string;

    cantidad_solicitada: number;
    cantidad_recibida: number;

    observaciones?: string;

    lote?: string;
    lpn?: string;

    es_vehiculo: boolean;

    unidades?: UnidadFisica[];
}

interface Props {
    productos: ProductoRecepcion[];
    editMode: boolean;

    onCantidadChange: (
        index: number,
        value: string
    ) => void;

    onObservacionChange: (
        index: number,
        value: string
    ) => void;

    onToggleUnidad?: (
        productoIndex: number,
        unidadIndex: number
    ) => void;

    onSeleccionarTodas?: (
        productoIndex: number
    ) => void;

    onDeseleccionarTodas?: (
        productoIndex: number
    ) => void;
}

export function RecepcionProductosTable({
    productos,
    editMode,
    onCantidadChange,
    onObservacionChange,
    onToggleUnidad,
    onSeleccionarTodas,
    onDeseleccionarTodas,
}: Props) {
    const [expanded, setExpanded] = useState<
        Record<number, boolean>
    >({});

    const toggleExpand = (index: number) => {
        setExpanded((prev) => ({
            ...prev,
            [index]: !prev[index],
        }));
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Productos a Recibir
                </CardTitle>
            </CardHeader>

            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[50px]" />
                            <TableHead>Producto</TableHead>
                            <TableHead>SKU</TableHead>
                            <TableHead>Lote</TableHead>
                            <TableHead>LPN</TableHead>
                            <TableHead>Progreso</TableHead>
                            <TableHead className="text-center">
                                Estado
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {productos.map(
                            (producto, index) => {
                                const esVehiculo =
                                    producto.es_vehiculo;

                                const total =
                                    producto
                                        .cantidad_solicitada;

                                const recibidos =
                                    esVehiculo
                                        ? producto.unidades?.filter(
                                            (
                                                u
                                            ) =>
                                                u.selected
                                        ).length || 0
                                        : producto.cantidad_recibida;

                                const porcentaje =
                                    total > 0
                                        ? Math.round(
                                            (recibidos /
                                                total) *
                                            100
                                        )
                                        : 0;

                                const completo =
                                    recibidos === total;

                                return (
                                    <Fragment
                                        key={
                                            producto.id
                                        }
                                    >
                                        <TableRow>
                                            <TableCell>
                                                {esVehiculo && (
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        onClick={() =>
                                                            toggleExpand(
                                                                index
                                                            )
                                                        }
                                                    >
                                                        {expanded[
                                                            index
                                                        ] ? (
                                                            <ChevronDown className="h-4 w-4" />
                                                        ) : (
                                                            <ChevronRight className="h-4 w-4" />
                                                        )}
                                                    </Button>
                                                )}
                                            </TableCell>

                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">
                                                        {
                                                            producto.nombre
                                                        }
                                                    </div>

                                                    {esVehiculo && (
                                                        <div className="text-xs text-muted-foreground">
                                                            {
                                                                recibidos
                                                            }
                                                            /
                                                            {
                                                                total
                                                            }{" "}
                                                            VINs
                                                            seleccionados
                                                        </div>
                                                    )}
                                                </div>
                                            </TableCell>

                                            <TableCell>
                                                <Badge variant="outline">
                                                    {
                                                        producto.codigo_sku
                                                    }
                                                </Badge>
                                            </TableCell>

                                            <TableCell>
                                                {producto.lote ||
                                                    "-"}
                                            </TableCell>

                                            <TableCell>
                                                {producto.lpn ? (
                                                    <Badge>
                                                        {
                                                            producto.lpn
                                                        }
                                                    </Badge>
                                                ) : (
                                                    "-"
                                                )}
                                            </TableCell>

                                            <TableCell className="w-[250px]">
                                                <div className="space-y-2">
                                                    <div className="flex justify-between text-xs">
                                                        <span>
                                                            {
                                                                recibidos
                                                            }
                                                            /
                                                            {
                                                                total
                                                            }
                                                        </span>

                                                        <span>
                                                            {
                                                                porcentaje
                                                            }

                                                            %
                                                        </span>
                                                    </div>

                                                    <Progress
                                                        value={
                                                            porcentaje
                                                        }
                                                    />
                                                </div>
                                            </TableCell>

                                            <TableCell className="text-center">
                                                {completo ? (
                                                    <Badge className="gap-1">
                                                        <CheckCircle2 className="h-3 w-3" />
                                                        Completo
                                                    </Badge>
                                                ) : (
                                                    <Badge
                                                        variant="secondary"
                                                        className="gap-1"
                                                    >
                                                        <AlertCircle className="h-3 w-3" />
                                                        Pendiente
                                                    </Badge>
                                                )}
                                            </TableCell>
                                        </TableRow>

                                        {expanded[
                                            index
                                        ] &&
                                            esVehiculo && (
                                                <TableRow>
                                                    <TableCell
                                                        colSpan={
                                                            7
                                                        }
                                                        className="bg-muted/20"
                                                    >
                                                        <div className="space-y-4 p-4">
                                                            <div className="flex justify-between">
                                                                <h4 className="font-medium">
                                                                    Unidades
                                                                    Físicas
                                                                </h4>

                                                                {editMode && (
                                                                    <div className="flex gap-2">
                                                                        <Button
                                                                            size="sm"
                                                                            variant="outline"
                                                                            onClick={() =>
                                                                                onSeleccionarTodas?.(
                                                                                    index
                                                                                )
                                                                            }
                                                                        >
                                                                            Seleccionar
                                                                            todas
                                                                        </Button>

                                                                        <Button
                                                                            size="sm"
                                                                            variant="outline"
                                                                            onClick={() =>
                                                                                onDeseleccionarTodas?.(
                                                                                    index
                                                                                )
                                                                            }
                                                                        >
                                                                            Limpiar
                                                                        </Button>
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <Table>
                                                                <TableHeader>
                                                                    <TableRow>
                                                                        <TableHead className="w-[60px]" />
                                                                        <TableHead>
                                                                            Chasis
                                                                        </TableHead>
                                                                        <TableHead>
                                                                            Motor
                                                                        </TableHead>
                                                                        <TableHead>
                                                                            Color
                                                                        </TableHead>
                                                                    </TableRow>
                                                                </TableHeader>

                                                                <TableBody>
                                                                    {producto.unidades?.map(
                                                                        (
                                                                            unidad,
                                                                            unidadIndex
                                                                        ) => (
                                                                            <TableRow
                                                                                key={
                                                                                    unidad.id
                                                                                }
                                                                            >
                                                                                <TableCell>
                                                                                    <Checkbox
                                                                                        checked={
                                                                                            unidad.selected
                                                                                        }
                                                                                        disabled={
                                                                                            !editMode
                                                                                        }
                                                                                        onCheckedChange={() =>
                                                                                            onToggleUnidad?.(
                                                                                                index,
                                                                                                unidadIndex
                                                                                            )
                                                                                        }
                                                                                    />
                                                                                </TableCell>

                                                                                <TableCell className="font-mono">
                                                                                    {
                                                                                        unidad.nro_serie_chasis
                                                                                    }
                                                                                </TableCell>

                                                                                <TableCell>
                                                                                    {
                                                                                        unidad.nro_motor
                                                                                    }
                                                                                </TableCell>

                                                                                <TableCell>
                                                                                    {
                                                                                        unidad.color_nombre
                                                                                    }
                                                                                </TableCell>
                                                                            </TableRow>
                                                                        )
                                                                    )}
                                                                </TableBody>
                                                            </Table>

                                                            <div>
                                                                <label className="mb-2 block text-sm font-medium">
                                                                    Observaciones
                                                                </label>

                                                                <Input
                                                                    value={
                                                                        producto.observaciones ||
                                                                        ""
                                                                    }
                                                                    disabled={
                                                                        !editMode
                                                                    }
                                                                    placeholder="Observaciones de recepción..."
                                                                    onChange={(
                                                                        e
                                                                    ) =>
                                                                        onObservacionChange(
                                                                            index,
                                                                            e
                                                                                .target
                                                                                .value
                                                                        )
                                                                    }
                                                                />
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}

                                        {!esVehiculo && (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={
                                                        7
                                                    }
                                                    className="bg-muted/20"
                                                >
                                                    <div className="flex items-center gap-6 p-4">
                                                        <div>
                                                            <label className="text-sm font-medium">
                                                                Cantidad
                                                                recibida
                                                            </label>

                                                            <Input
                                                                type="number"
                                                                min={
                                                                    0
                                                                }
                                                                max={
                                                                    producto.cantidad_solicitada
                                                                }
                                                                className="mt-1 w-32"
                                                                disabled={
                                                                    !editMode
                                                                }
                                                                value={
                                                                    producto.cantidad_recibida
                                                                }
                                                                onChange={(
                                                                    e
                                                                ) =>
                                                                    onCantidadChange(
                                                                        index,
                                                                        e
                                                                            .target
                                                                            .value
                                                                    )
                                                                }
                                                            />
                                                        </div>

                                                        <div className="flex-1">
                                                            <label className="text-sm font-medium">
                                                                Observaciones
                                                            </label>

                                                            <Input
                                                                className="mt-1"
                                                                value={
                                                                    producto.observaciones ||
                                                                    ""
                                                                }
                                                                disabled={
                                                                    !editMode
                                                                }
                                                                onChange={(
                                                                    e
                                                                ) =>
                                                                    onObservacionChange(
                                                                        index,
                                                                        e
                                                                            .target
                                                                            .value
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </Fragment>
                                );
                            }
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}