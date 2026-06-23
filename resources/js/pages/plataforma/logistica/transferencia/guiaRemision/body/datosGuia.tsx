import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { GuiaRemisionForm } from "../../type";

interface DatosGuiaProps {
    data: GuiaRemisionForm;
    setData: (key: keyof GuiaRemisionForm, value: any) => void;
    errors: Partial<Record<keyof GuiaRemisionForm, string>>;
}

const motivosTraslado = [
    { value: "01", label: "Venta" },
    { value: "02", label: "Compra" },
    { value: "04", label: "Traslado entre establecimientos" },
    { value: "08", label: "Devolución" },
    { value: "09", label: "Exportación" },
    { value: "14", label: "Otros" },
];

const modalidadesTransporte = [
    { value: "01", label: "Público" },
    { value: "02", label: "Privado" },
];

export function DatosGuia({ data, setData, errors }: DatosGuiaProps) {
    return (
        <div className="space-y-4">
            <h4 className="text-sm font-semibold">
                Datos de la Guía
            </h4>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="serie">Serie</Label>
                    <Input
                        id="serie"
                        value={data.serie}
                        onChange={(e) => setData("serie", e.target.value)}
                        placeholder="T001"
                        required
                    />
                    {errors.serie && (
                        <p className="text-sm text-red-500 mt-1">
                            {errors.serie}
                        </p>
                    )}
                </div>

                <div>
                    <Label>Fecha de Emisión</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !data.fecha_emision && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {data.fecha_emision ? (
                                    format(
                                        new Date(data.fecha_emision),
                                        "PPP",
                                        { locale: es }
                                    )
                                ) : (
                                    <span>Seleccionar fecha</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={
                                    data.fecha_emision instanceof Date
                                        ? data.fecha_emision
                                        : new Date(data.fecha_emision)
                                }
                                onSelect={(date) => date && setData("fecha_emision", date)}
                                locale={es}
                            />
                        </PopoverContent>
                    </Popover>
                    {errors.fecha_emision && (
                        <p className="text-sm text-red-500 mt-1">{errors.fecha_emision}</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label>Fecha Inicio Traslado</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !data.fecha_inicio_traslado && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {data.fecha_inicio_traslado ? (
                                    format(
                                        new Date(data.fecha_inicio_traslado),
                                        "PPP",
                                        { locale: es }
                                    )
                                ) : (
                                    <span>Seleccionar fecha</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={
                                    data.fecha_inicio_traslado instanceof Date
                                        ? data.fecha_inicio_traslado
                                        : new Date(data.fecha_inicio_traslado)
                                }
                                onSelect={(date) => date && setData("fecha_inicio_traslado", date)}
                                locale={es}
                            />
                        </PopoverContent>
                    </Popover>
                    {errors.fecha_inicio_traslado && (
                        <p className="text-sm text-red-500 mt-1">{errors.fecha_inicio_traslado}</p>
                    )}
                </div>

                <div>
                    <Label htmlFor="motivo_traslado">
                        Motivo de Traslado
                    </Label>
                    <Select
                        value={data.motivo_traslado}
                        onValueChange={(value) => setData("motivo_traslado", value)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Seleccionar motivo" />
                        </SelectTrigger>
                        <SelectContent>
                            {motivosTraslado.map((motivo) => (
                                <SelectItem key={motivo.value} value={motivo.value}>
                                    {motivo.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {errors.motivo_traslado && (
                        <p className="text-sm text-red-500 mt-1">{errors.motivo_traslado}</p>
                    )}
                </div>
            </div>

            <div>
                <Label htmlFor="modalidad_transporte">
                    Modalidad de Transporte
                </Label>
                <Select
                    value={data.modalidad_transporte}
                    onValueChange={(value) => setData("modalidad_transporte", value)}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Seleccionar modalidad" />
                    </SelectTrigger>
                    <SelectContent>
                        {modalidadesTransporte.map((modalidad) => (
                            <SelectItem key={modalidad.value} value={modalidad.value}>
                                {modalidad.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {errors.modalidad_transporte && (
                    <p className="text-sm text-red-500 mt-1">{errors.modalidad_transporte}</p>
                )}
            </div>
        </div>
    );
}