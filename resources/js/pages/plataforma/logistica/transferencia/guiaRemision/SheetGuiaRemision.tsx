import { useState } from "react";
import { useForm } from "@inertiajs/react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package, Truck } from "lucide-react";
import { format } from "date-fns";
import { Transferencia } from "../types/transferencia";
import { DatosGuia } from "./body/datosGuia";
import { DatosTransportistas } from "./body/datosTransportistas";

interface SheetGuiaRemisionProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    transferencia: Transferencia;
    onSuccess?: () => void;
}

export function SheetGuiaRemision({
    open,
    onOpenChange,
    transferencia,
    onSuccess,
}: SheetGuiaRemisionProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { post, setData, data, errors, reset } = useForm({
        serie: "T001",
        fecha_emision: new Date(),
        fecha_inicio_traslado: new Date(),
        motivo_traslado: "04",
        modalidad_transporte: "02",
        transportista_ruc: "",
        transportista_razon_social: "",
        conductor_dni: "",
        conductor_nombre: "",
        conductor_licencia: "",
        vehiculo_placa: "",
        observaciones: "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        post(
            route("transferencias.generar-guia", {
                codigo_transferencia: transferencia.codigo_transferencia,
            }),
            {
                data: {
                    ...data,
                    fecha_emision: data.fecha_emision instanceof Date
                        ? format(data.fecha_emision, "yyyy-MM-dd HH:mm:ss")
                        : data.fecha_emision,
                    fecha_inicio_traslado: data.fecha_inicio_traslado instanceof Date
                        ? format(data.fecha_inicio_traslado, "yyyy-MM-dd HH:mm:ss")
                        : data.fecha_inicio_traslado,
                },
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    onOpenChange(false);
                    if (onSuccess) onSuccess();
                },
                onFinish: () => setIsSubmitting(false),
            }
        );
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-2xl overflow-y-auto">
                <form onSubmit={handleSubmit}>
                    <SheetHeader>
                        <SheetTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5 text-green-500" />
                            Generar Guía de Remisión
                        </SheetTitle>
                        <SheetDescription>
                            Complete los datos para generar la guía de remisión
                            de la transferencia{" "}
                            <strong>{transferencia.codigo_transferencia}</strong>
                        </SheetDescription>
                    </SheetHeader>

                    <div className="grid gap-6 py-6">
                        {/* Información de la Transferencia */}
                        <div className="rounded-lg bg-zinc-50 dark:bg-zinc-900 p-4">
                            <h4 className="text-sm font-semibold mb-3">
                                Información de la Transferencia
                            </h4>
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div>
                                    <span className="text-zinc-500">
                                        Origen:
                                    </span>
                                    <p className="font-medium">
                                        {transferencia.sucursal_con_stock?.nombre}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-zinc-500">
                                        Destino:
                                    </span>
                                    <p className="font-medium">
                                        {transferencia.sucursal_sin_stock?.nombre}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-zinc-500">
                                        Motivo:
                                    </span>
                                    <p className="font-medium capitalize">
                                        {transferencia.motivo}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-zinc-500">
                                        Unidades:
                                    </span>
                                    <p className="font-medium">
                                        {transferencia.detalle_transferencia?.reduce(
                                            (sum, item) => sum + item.cantidad,
                                            0
                                        ) || 0}{" "}
                                        unidades
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Datos de la Guía - Pasamos el estado como props */}
                        <DatosGuia
                            data={data}
                            setData={setData}
                            errors={errors}
                        />

                        {/* Datos del Transportista - Pasamos el estado como props */}
                        <DatosTransportistas
                            data={data}
                            setData={setData}
                            errors={errors}
                        />

                        {/* Observaciones */}
                        <div>
                            <Label htmlFor="observaciones">Observaciones</Label>
                            <Input
                                id="observaciones"
                                value={data.observaciones}
                                onChange={(e) =>
                                    setData("observaciones", e.target.value)
                                }
                                placeholder="Observaciones adicionales..."
                            />
                            {errors.observaciones && (
                                <p className="text-sm text-red-500 mt-1">
                                    {errors.observaciones}
                                </p>
                            )}
                        </div>
                    </div>

                    <SheetFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Generando...
                                </>
                            ) : (
                                <>
                                    <Truck className="h-4 w-4 mr-2" />
                                    Generar Guía
                                </>
                            )}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}