import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GuiaRemisionForm } from "../../type";

interface DatosTransportistasProps {
    data: GuiaRemisionForm;
    setData: (key: keyof GuiaRemisionForm, value: any) => void;
    errors: Partial<Record<keyof GuiaRemisionForm, string>>;
}

export function DatosTransportistas({ data, setData, errors }: DatosTransportistasProps) {
    return (
        <div className="space-y-4">
            <h4 className="text-sm font-semibold">
                Datos del Transportista (Opcional)
            </h4>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="transportista_ruc">
                        RUC Transportista
                    </Label>
                    <Input
                        id="transportista_ruc"
                        type="text"
                        value={data.transportista_ruc}
                        onChange={(e) => {
                            const soloNumeros = e.target.value.replace(/\D/g, '');
                            setData("transportista_ruc", soloNumeros)
                        }}
                        placeholder="20601234567"
                        maxLength={11}

                    />
                    {errors.transportista_ruc && (
                        <p className="text-sm text-red-500 mt-1">{errors.transportista_ruc}</p>
                    )}
                </div>

                <div>
                    <Label htmlFor="transportista_razon_social">
                        Razón Social
                    </Label>
                    <Input
                        id="transportista_razon_social"
                        value={data.transportista_razon_social}
                        onChange={(e) => setData("transportista_razon_social", e.target.value)}
                        placeholder="Transportes El Rápido SAC"
                    />
                    {errors.transportista_razon_social && (
                        <p className="text-sm text-red-500 mt-1">{errors.transportista_razon_social}</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="conductor_dni">
                        DNI Conductor
                    </Label>
                    <Input
                        id="conductor_dni"
                        type="text"
                        value={data.conductor_dni}
                        onChange={(e) => {
                            const soloNumeros = e.target.value.replace(/\D/g, '');
                            setData("conductor_dni", soloNumeros)
                        }}
                        placeholder="45678912"
                        maxLength={8}
                    />
                    {errors.conductor_dni && (
                        <p className="text-sm text-red-500 mt-1">{errors.conductor_dni}</p>
                    )}
                </div>

                <div>
                    <Label htmlFor="conductor_nombre">
                        Nombre Conductor
                    </Label>
                    <Input
                        id="conductor_nombre"
                        value={data.conductor_nombre}
                        type="text"
                        onChange={(e) => {
                            const soloTexto = e.target.value.replace(/[^a-zA-ZÑñÁÉÍÓÚáéíóúüÜ\s]/g, '');
                            setData("conductor_nombre", soloTexto)
                        }}
                        placeholder="Carlos Mendoza"
                    />
                    {errors.conductor_nombre && (
                        <p className="text-sm text-red-500 mt-1">{errors.conductor_nombre}</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="conductor_licencia">
                        Licencia Conductor
                    </Label>
                    <Input
                        id="conductor_licencia"
                        value={data.conductor_licencia}
                        onChange={(e) => {
                            const soloAlfanumerico = e.target.value.replace(/[^a-zA-Z0-9\-\s]/g, '');
                            setData("conductor_licencia", soloAlfanumerico)
                        }}
                        placeholder="A-456123"
                        type="text"
                        maxLength={12}
                    />
                    {errors.conductor_licencia && (
                        <p className="text-sm text-red-500 mt-1">{errors.conductor_licencia}</p>
                    )}
                </div>

                <div>
                    <Label htmlFor="vehiculo_placa">
                        Placa Vehículo
                    </Label>
                    <Input
                        id="vehiculo_placa"
                        value={data.vehiculo_placa}
                        onChange={(e) => setData("vehiculo_placa", e.target.value)}
                        placeholder="AB-1234"
                        maxLength={7}
                    />
                    {errors.vehiculo_placa && (
                        <p className="text-sm text-red-500 mt-1">{errors.vehiculo_placa}</p>
                    )}
                </div>
            </div>
        </div>
    );
}