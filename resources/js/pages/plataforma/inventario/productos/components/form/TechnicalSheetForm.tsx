// components/form/TechnicalSheetForm.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Cog, Wrench, Disc, Gauge, Shield, Bike } from "lucide-react";

interface TechnicalSheetFormProps {
    formData: any;
    handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    handleSelectChange: (name: string, value: string) => void;
    variant?: "general" | "full";
}

export function TechnicalSheetForm({ formData, handleChange, handleSelectChange, variant = "full" }: TechnicalSheetFormProps) {
    return (
        <div className="space-y-6">
            {/* Motor y Rendimiento */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Cog className="h-5 w-5" />
                        Motor y Rendimiento
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                        <Label>Tipo de Vehículo</Label>
                        <Select
                            value={formData.tipo_vehiculo || ""}
                            onValueChange={(v) => handleSelectChange("tipo_vehiculo", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Pistera">Pistera</SelectItem>
                                <SelectItem value="Chacra / Todo Terreno">Chacra / Todo Terreno</SelectItem>
                                <SelectItem value="Scooter">Scooter</SelectItem>
                                <SelectItem value="Cruiser">Cruiser</SelectItem>
                                <SelectItem value="Cuatrimoto (ATV)">Cuatrimoto (ATV)</SelectItem>
                                <SelectItem value="UTV">UTV</SelectItem>
                                <SelectItem value="Carguero">Carguero</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Cilindraje</Label>
                        <Input
                            name="cilindraje"
                            value={formData.cilindraje || ""}
                            onChange={handleChange}
                            placeholder="Ej: 155 cc"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Ciclo del Motor</Label>
                        <Select
                            value={formData.ciclo_motor || ""}
                            onValueChange={(v) => handleSelectChange("ciclo_motor", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="2 Tiempos (2T)">2 Tiempos (2T)</SelectItem>
                                <SelectItem value="4 Tiempos (4T)">4 Tiempos (4T)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Tipo de Motor</Label>
                        <Select
                            value={formData.tipo_motor || ""}
                            onValueChange={(v) => handleSelectChange("tipo_motor", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Monocilíndrico">Monocilíndrico</SelectItem>
                                <SelectItem value="Bicilíndrico">Bicilíndrico</SelectItem>
                                <SelectItem value="Tricilíndrico">Tricilíndrico</SelectItem>
                                <SelectItem value="Tetracilíndrico">Tetracilíndrico</SelectItem>
                                <SelectItem value="V-Twin">V-Twin</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Válvulas por Cilindro</Label>
                        <Select
                            value={formData.nro_valvulas || ""}
                            onValueChange={(v) => handleSelectChange("nro_valvulas", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="2">2 válvulas</SelectItem>
                                <SelectItem value="3">3 válvulas</SelectItem>
                                <SelectItem value="4">4 válvulas</SelectItem>
                                <SelectItem value="5">5 válvulas</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Potencia Máxima</Label>
                        <Input
                            name="potencia_maxima"
                            value={formData.potencia_maxima || ""}
                            onChange={handleChange}
                            placeholder="Ej: 19.0 HP @ 10000 RPM"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Torque Máximo</Label>
                        <Input
                            name="torque_maximo"
                            value={formData.torque_maximo || ""}
                            onChange={handleChange}
                            placeholder="Ej: 14.7 Nm @ 8500 RPM"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Alimentación</Label>
                        <Select
                            value={formData.alimentacion || ""}
                            onValueChange={(v) => handleSelectChange("alimentacion", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Carburador">Carburador</SelectItem>
                                <SelectItem value="Inyección Electrónica (EFI)">Inyección Electrónica (EFI)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Refrigeración</Label>
                        <Select
                            value={formData.sistema_refrigeracion || ""}
                            onValueChange={(v) => handleSelectChange("sistema_refrigeracion", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Aire">Aire</SelectItem>
                                <SelectItem value="Líquida">Líquida</SelectItem>
                                <SelectItem value="Aceite">Aceite</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Encendido</Label>
                        <Select
                            value={formData.sistema_encendido || ""}
                            onValueChange={(v) => handleSelectChange("sistema_encendido", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Eléctrico">Eléctrico</SelectItem>
                                <SelectItem value="Patada">Patada</SelectItem>
                                <SelectItem value="Ambos">Ambos</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Transmisión y Chasis */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wrench className="h-5 w-5" />
                        Transmisión y Chasis
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                        <Label>Tipo de Transmisión</Label>
                        <Select
                            value={formData.tipo_transmision || ""}
                            onValueChange={(v) => handleSelectChange("tipo_transmision", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Mecánica">Mecánica</SelectItem>
                                <SelectItem value="Automática (CVT)">Automática (CVT)</SelectItem>
                                <SelectItem value="Semiautomática">Semiautomática</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Detalle de Transmisión</Label>
                        <Input
                            name="transmision_detalle"
                            value={formData.transmision_detalle || ""}
                            onChange={handleChange}
                            placeholder="Ej: 6 velocidades"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Transmisión Final</Label>
                        <Select
                            value={formData.transmision_final || ""}
                            onValueChange={(v) => handleSelectChange("transmision_final", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Cadena">Cadena</SelectItem>
                                <SelectItem value="Cardán (Eje)">Cardán (Eje)</SelectItem>
                                <SelectItem value="Correa">Correa</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Tracción</Label>
                        <Select
                            value={formData.tipo_traccion || ""}
                            onValueChange={(v) => handleSelectChange("tipo_traccion", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="2WD (4x2)">2WD (4x2)</SelectItem>
                                <SelectItem value="4WD (4x4)">4WD (4x4)</SelectItem>
                                <SelectItem value="4WD con Bloqueo de Diferencial">4WD con Bloqueo de Diferencial</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Tipo de Clutch</Label>
                        <Select
                            value={formData.tipo_clutch || ""}
                            onValueChange={(v) => handleSelectChange("tipo_clutch", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Húmedo">Húmedo</SelectItem>
                                <SelectItem value="Seco">Seco</SelectItem>
                                <SelectItem value="Anti-rebote">Anti-rebote</SelectItem>
                                <SelectItem value="Automático Centrífugo">Automático Centrífugo</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Tipo de Chasis</Label>
                        <Select
                            value={formData.tipo_chasis || ""}
                            onValueChange={(v) => handleSelectChange("tipo_chasis", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Tipo viga">Tipo viga</SelectItem>
                                <SelectItem value="Tipo tubular">Tipo tubular</SelectItem>
                                <SelectItem value="Cuna de acero">Cuna de acero</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Suspensión y Frenos */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Disc className="h-5 w-5" />
                        Suspensión y Frenos
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                        <Label>Suspensión Delantera</Label>
                        <Select
                            value={formData.suspension_delantera || ""}
                            onValueChange={(v) => handleSelectChange("suspension_delantera", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Horquilla Telescópica">Horquilla Telescópica</SelectItem>
                                <SelectItem value="Horquilla Invertida">Horquilla Invertida</SelectItem>
                                <SelectItem value="Doble brazo en A (Independiente)">Doble brazo en A (Independiente)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Suspensión Trasera</Label>
                        <Select
                            value={formData.suspension_trasera || ""}
                            onValueChange={(v) => handleSelectChange("suspension_trasera", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Monoamortiguador">Monoamortiguador</SelectItem>
                                <SelectItem value="Doble Amortiguador">Doble Amortiguador</SelectItem>
                                <SelectItem value="Brazo oscilante con doble amortiguador">Brazo oscilante con doble amortiguador</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Freno Delantero</Label>
                        <Select
                            value={formData.freno_delantero_tipo || ""}
                            onValueChange={(v) => handleSelectChange("freno_delantero_tipo", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Tambor">Tambor</SelectItem>
                                <SelectItem value="Disco Hidráulico">Disco Hidráulico</SelectItem>
                                <SelectItem value="Disco Ventilado">Disco Ventilado</SelectItem>
                                <SelectItem value="Doble Disco Hidráulico">Doble Disco Hidráulico</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Freno Trasero</Label>
                        <Select
                            value={formData.freno_trasero_tipo || ""}
                            onValueChange={(v) => handleSelectChange("freno_trasero_tipo", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Tambor">Tambor</SelectItem>
                                <SelectItem value="Disco Hidráulico">Disco Hidráulico</SelectItem>
                                <SelectItem value="Disco Ventilado">Disco Ventilado</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Tecnología de Frenado</Label>
                        <Select
                            value={formData.tecnologia_frenado || ""}
                            onValueChange={(v) => handleSelectChange("tecnologia_frenado", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="ABS Dual Channel">ABS Dual Channel</SelectItem>
                                <SelectItem value="ABS Single Channel">ABS Single Channel</SelectItem>
                                <SelectItem value="CBS">CBS</SelectItem>
                                <SelectItem value="Ninguno">Ninguno</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Dimensiones y Capacidades */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Gauge className="h-5 w-5" />
                        Dimensiones y Capacidades
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                        <Label>Peso Seco (kg)</Label>
                        <Input
                            name="peso_seco_kg"
                            type="number"
                            step="0.01"
                            value={formData.peso_seco_kg || ""}
                            onChange={handleChange}
                            placeholder="Ej: 139.00"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Capacidad del Tanque</Label>
                        <Input
                            name="capacidad_tanque_galones"
                            value={formData.capacidad_tanque_galones || ""}
                            onChange={handleChange}
                            placeholder="Ej: 2.6 galones"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Capacidad de Carga (kg)</Label>
                        <Input
                            name="capacidad_carga_kg"
                            value={formData.capacidad_carga_kg || ""}
                            onChange={handleChange}
                            placeholder="Ej: 130 kg"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Dimensiones (Largo x Ancho x Alto)</Label>
                        <Input
                            name="dimensiones_largo_ancho_alto"
                            value={formData.dimensiones_largo_ancho_alto || ""}
                            onChange={handleChange}
                            placeholder="Ej: 2020mm x 800mm x 1070mm"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Distancia al Suelo (mm)</Label>
                        <Input
                            name="distancia_suelo_mm"
                            value={formData.distancia_suelo_mm || ""}
                            onChange={handleChange}
                            placeholder="Ej: 170mm"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Neumático Delantero</Label>
                        <Input
                            name="medida_neumatico_delantero"
                            value={formData.medida_neumatico_delantero || ""}
                            onChange={handleChange}
                            placeholder="Ej: 100/80-17"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Neumático Trasero</Label>
                        <Input
                            name="medida_neumatico_trasero"
                            value={formData.medida_neumatico_trasero || ""}
                            onChange={handleChange}
                            placeholder="Ej: 140/70-17"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Tipo de Rin</Label>
                        <Input
                            name="tipo_rin"
                            value={formData.tipo_rin || ""}
                            onChange={handleChange}
                            placeholder="Ej: Aleación"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Equipamiento y Tecnología */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        Equipamiento y Tecnología
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                        <Label>Año Modelo</Label>
                        <Input
                            name="anio_fabricacion_modelo"
                            type="number"
                            value={formData.anio_fabricacion_modelo || ""}
                            onChange={handleChange}
                            placeholder="Ej: 2026"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Norma de Emisiones</Label>
                        <Select
                            value={formData.norma_emisiones || ""}
                            onValueChange={(v) => handleSelectChange("norma_emisiones", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Euro 3">Euro 3</SelectItem>
                                <SelectItem value="Euro 4">Euro 4</SelectItem>
                                <SelectItem value="Euro 5">Euro 5</SelectItem>
                                <SelectItem value="EPA">EPA</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Posición de Manejo</Label>
                        <Select
                            value={formData.posicion_manejo || ""}
                            onValueChange={(v) => handleSelectChange("posicion_manejo", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Agresiva">Agresiva</SelectItem>
                                <SelectItem value="Ergonómica">Ergonómica</SelectItem>
                                <SelectItem value="Touring">Touring</SelectItem>
                                <SelectItem value="Trabajo / Utilitaria">Trabajo / Utilitaria</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Tipo de Iluminación</Label>
                        <Select
                            value={formData.tipo_iluminacion || ""}
                            onValueChange={(v) => handleSelectChange("tipo_iluminacion", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Halógeno">Halógeno</SelectItem>
                                <SelectItem value="LED">LED</SelectItem>
                                <SelectItem value="Mixto">Mixto</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Tipo de Tablero</Label>
                        <Select
                            value={formData.tipo_tablero || ""}
                            onValueChange={(v) => handleSelectChange("tipo_tablero", v)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Analógico">Analógico</SelectItem>
                                <SelectItem value="Digital">Digital</SelectItem>
                                <SelectItem value="Mixto">Mixto</SelectItem>
                                <SelectItem value="Pantalla TFT / LCD">Pantalla TFT / LCD</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label>Origen / País</Label>
                        <Input
                            name="origen_pais"
                            value={formData.origen_pais || ""}
                            onChange={handleChange}
                            placeholder="Ej: India / Japón"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Material de Construcción</Label>
                        <Input
                            name="material_construccion"
                            value={formData.material_construccion || ""}
                            onChange={handleChange}
                            placeholder="Ej: Aluminio, acero"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>N° de Parte Fabricante</Label>
                        <Input
                            name="nro_parte_fabricante"
                            value={formData.nro_parte_fabricante || ""}
                            onChange={handleChange}
                            placeholder="Ej: MT15-YAM-2026"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Modelos Compatibles</Label>
                        <Input
                            name="modelos_compatibles"
                            value={formData.modelos_compatibles || ""}
                            onChange={handleChange}
                            placeholder="Ej: R15 V4, MT-15"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2 lg:col-span-3">
                        <Label>Extras / Equipamiento Especial</Label>
                        <Textarea
                            name="extras_equipamiento"
                            value={formData.extras_equipamiento || ""}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Ej: Conectividad Bluetooth, Luces LED diurnas, etc."
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}