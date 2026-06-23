import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// Definir campos obligatorios
// Ajusta según tus necesidades de negocio
const requiredFields = {
    tipo_vehiculo: z.enum(['Pistera', 'Chacra / Todo Terreno', 'Scooter', 'Cruiser', 'Cuatrimoto (ATV)', 'UTV', 'Carguero']),
    cilindraje: z.string().min(1, 'El cilindraje es requerido').max(50),
    // Puedes agregar más campos obligatorios aquí
    // Ejemplo: anio_fabricacion_modelo: z.number().min(1900, 'Año requerido'),
} as const;

// Esquema de validación completo con opcionales
const fichaSchema = z.object({
    // Categorización técnica general - TIPO_VEHICULO ES OBLIGATORIO
    tipo_vehiculo: requiredFields.tipo_vehiculo.nullable(),

    // Motor y rendimiento - CILINDRAJE ES OBLIGATORIO
    cilindraje: requiredFields.cilindraje.nullable(),

    // Resto de campos opcionales
    ciclo_motor: z.enum(['2 Tiempos (2T)', '4 Tiempos (4T)']).nullable(),
    tipo_motor: z.enum(['Monocilíndrico', 'Bicilíndrico', 'Tricilíndrico', 'Tetracilíndrico', 'V-Twin']).nullable(),
    nro_valvulas: z.enum(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']).nullable(),
    potencia_maxima: z.string().max(100).nullable(),
    torque_maximo: z.string().max(100).nullable(),
    alimentacion: z.enum(['Carburador', 'Inyección Electrónica (EFI)']).nullable(),
    sistema_refrigeracion: z.enum(['Aire', 'Líquida', 'Aceite', 'Aire asistido por ventilador']).nullable(),
    sistema_encendido: z.enum(['Eléctrico', 'Patada', 'Ambos']).nullable(),

    // Transmisión y tracción
    tipo_transmision: z.enum(['Mecánica', 'Automática (CVT)', 'Semiautomática']).nullable(),
    transmision_detalle: z.string().nullable(),
    transmision_final: z.enum(['Cadena', 'Cardán (Eje)', 'Correa']).nullable(),
    tipo_traccion: z.enum(['2WD (4x2)', '4WD (4x4)', '4WD con Bloqueo de Diferencial']).nullable(),
    tipo_clutch: z.enum(['Húmedo', 'Seco', 'Anti-rebote', 'Automático Centrífugo']).nullable(),

    // Chasis, suspensión y frenos
    tipo_chasis: z.enum(['Tipo viga', 'Tipo tubular', 'Cuna de acero']).nullable(),
    suspension_delantera: z.enum(['Horquilla Telescópica', 'Horquilla Invertida', 'Doble brazo en A (Independiente)']).nullable(),
    suspension_trasera: z.enum(['Monoamortiguador', 'Doble Amortiguador', 'Brazo oscilante con doble amortiguador']).nullable(),
    freno_delantero_tipo: z.enum(['Tambor', 'Disco Hidráulico', 'Disco Ventilado', 'Doble Disco Hidráulico']).nullable(),
    freno_trasero_tipo: z.enum(['Tambor', 'Disco Hidráulico', 'Disco Ventilado']).nullable(),
    tecnologia_frenado: z.enum(['ABS Dual Channel', 'ABS Single Channel', 'CBS', 'Ninguno']).nullable(),

    // Ruedas y medidas
    medida_neumatico_delantero: z.string().nullable(),
    medida_neumatico_trasero: z.string().nullable(),
    tipo_rin: z.string().max(100).nullable(),

    // Dimensiones, capacidades y carga
    peso_seco_kg: z.number().nullable().transform(v => v === undefined ? null : v),
    capacidad_tanque_galones: z.string().nullable(),
    capacidad_carga_kg: z.string().nullable(),
    dimensiones_largo_ancho_alto: z.string().nullable(),
    distancia_suelo_mm: z.string().nullable(),
    anio_fabricacion_modelo: z.number().nullable().transform(v => v === undefined ? null : v),

    // Equipamiento y electrónica
    norma_emisiones: z.enum(['Euro 3', 'Euro 4', 'Euro 5', 'EPA']).nullable(),
    posicion_manejo: z.enum(['Agresiva', 'Ergonómica', 'Touring', 'Trabajo / Utilitaria']).nullable(),
    tipo_iluminacion: z.enum(['Halógeno', 'LED', 'Mixto']).nullable(),
    tipo_tablero: z.enum(['Analógico', 'Digital', 'Mixto', 'Pantalla TFT / LCD']).nullable(),
    extras_equipamiento: z.string().nullable(),

    // Ficha para repuestos / otros
    material_construccion: z.string().nullable(),
    nro_parte_fabricante: z.string().nullable(),
    modelos_compatibles: z.string().nullable(),
    origen_pais: z.string().nullable(),
});

type FichaFormValues = z.infer<typeof fichaSchema>;

interface FichaFormProps {
    initialData?: Partial<FichaFormValues>;
    onSubmit: (data: FichaFormValues) => void;
    isEditing?: boolean;
}

export default function FichaForm({ initialData = {}, onSubmit, isEditing = false }: FichaFormProps) {
    const form = useForm<FichaFormValues>({
        resolver: zodResolver(fichaSchema),
        defaultValues: {
            tipo_vehiculo: null,
            cilindraje: '',
            ciclo_motor: null,
            tipo_motor: null,
            nro_valvulas: null,
            potencia_maxima: '',
            torque_maximo: '',
            alimentacion: null,
            sistema_refrigeracion: null,
            sistema_encendido: null,
            tipo_transmision: null,
            transmision_detalle: '',
            transmision_final: null,
            tipo_traccion: null,
            tipo_clutch: null,
            tipo_chasis: null,
            suspension_delantera: null,
            suspension_trasera: null,
            freno_delantero_tipo: null,
            freno_trasero_tipo: null,
            tecnologia_frenado: null,
            medida_neumatico_delantero: '',
            medida_neumatico_trasero: '',
            tipo_rin: '',
            peso_seco_kg: null,
            capacidad_tanque_galones: '',
            capacidad_carga_kg: '',
            dimensiones_largo_ancho_alto: '',
            distancia_suelo_mm: '',
            anio_fabricacion_modelo: null,
            norma_emisiones: null,
            posicion_manejo: null,
            tipo_iluminacion: null,
            tipo_tablero: null,
            extras_equipamiento: '',
            material_construccion: '',
            nro_parte_fabricante: '',
            modelos_compatibles: '',
            origen_pais: '',
            ...initialData,
        },
    });

    // Verificar si los campos obligatorios están completos
    const isFormValid = () => {
        const values = form.getValues();
        // Verificar campos obligatorios
        const hasTipoVehiculo = values.tipo_vehiculo && values.tipo_vehiculo.trim() !== '';
        const hasCilindraje = values.cilindraje && values.cilindraje.trim() !== '';

        // El botón solo se habilita si ambos campos obligatorios están llenos
        return hasTipoVehiculo && hasCilindraje;
    };

    const handleSubmit = (data: FichaFormValues) => {
        onSubmit(data);
    };

    // Forzar re-render cuando cambian los valores para actualizar el estado del botón
    const watchedFields = form.watch(['tipo_vehiculo', 'cilindraje']);

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <Tabs defaultValue="general" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6">
                        <TabsTrigger value="general">General</TabsTrigger>
                        <TabsTrigger value="motor">Motor</TabsTrigger>
                        <TabsTrigger value="transmision">Transmisión</TabsTrigger>
                        <TabsTrigger value="chasis">Chasis/Frenos</TabsTrigger>
                        <TabsTrigger value="dimensiones">Dimensiones</TabsTrigger>
                        <TabsTrigger value="equipamiento">Equipamiento</TabsTrigger>
                    </TabsList>

                    {/* General - Campos obligatorios con indicador visual */}
                    <TabsContent value="general" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    Categorización Técnica
                                    <span className="text-xs text-red-500 font-normal">*Campos obligatorios</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="tipo_vehiculo"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-1">
                                                Tipo de Vehículo
                                                <span className="text-red-500">*</span>
                                            </FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger className={!field.value ? 'border-red-300' : ''}>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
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
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="origen_pais"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>País de Origen</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: China, India, Brasil" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Motor */}
                    <TabsContent value="motor" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    Motor y Rendimiento
                                    <span className="text-xs text-red-500 font-normal">*Campos obligatorios</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="cilindraje"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="flex items-center gap-1">
                                                Cilindraje
                                                <span className="text-red-500">*</span>
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Ej: 292cc"
                                                    {...field}
                                                    value={field.value || ''}
                                                    className={!field.value ? 'border-red-300' : ''}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="ciclo_motor"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Ciclo del Motor</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar ciclo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="2 Tiempos (2T)">2 Tiempos (2T)</SelectItem>
                                                    <SelectItem value="4 Tiempos (4T)">4 Tiempos (4T)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="tipo_motor"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Motor</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Monocilíndrico">Monocilíndrico</SelectItem>
                                                    <SelectItem value="Bicilíndrico">Bicilíndrico</SelectItem>
                                                    <SelectItem value="Tricilíndrico">Tricilíndrico</SelectItem>
                                                    <SelectItem value="Tetracilíndrico">Tetracilíndrico</SelectItem>
                                                    <SelectItem value="V-Twin">V-Twin</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="nro_valvulas"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Número de Válvulas</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar cantidad" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].map(n => (
                                                        <SelectItem key={n} value={n}>{n}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="potencia_maxima"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Potencia Máxima</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: 28 HP @ 8500 RPM" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="torque_maximo"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Torque Máximo</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: 25 Nm @ 7000 RPM" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="alimentacion"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Alimentación</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar alimentación" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Carburador">Carburador</SelectItem>
                                                    <SelectItem value="Inyección Electrónica (EFI)">Inyección Electrónica (EFI)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="sistema_refrigeracion"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Sistema de Refrigeración</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar sistema" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Aire">Aire</SelectItem>
                                                    <SelectItem value="Líquida">Líquida</SelectItem>
                                                    <SelectItem value="Aceite">Aceite</SelectItem>
                                                    <SelectItem value="Aire asistido por ventilador">Aire asistido por ventilador</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="sistema_encendido"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Sistema de Encendido</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar sistema" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Eléctrico">Eléctrico</SelectItem>
                                                    <SelectItem value="Patada">Patada</SelectItem>
                                                    <SelectItem value="Ambos">Ambos</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Transmisión */}
                    <TabsContent value="transmision" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Transmisión y Tracción</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="tipo_transmision"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Transmisión</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Mecánica">Mecánica</SelectItem>
                                                    <SelectItem value="Automática (CVT)">Automática (CVT)</SelectItem>
                                                    <SelectItem value="Semiautomática">Semiautomática</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="transmision_detalle"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Detalle de Transmisión</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: 6 velocidades / Automática con Reversa" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="transmision_final"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Transmisión Final</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Cadena">Cadena</SelectItem>
                                                    <SelectItem value="Cardán (Eje)">Cardán (Eje)</SelectItem>
                                                    <SelectItem value="Correa">Correa</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="tipo_traccion"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Tracción</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tracción" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="2WD (4x2)">2WD (4x2)</SelectItem>
                                                    <SelectItem value="4WD (4x4)">4WD (4x4)</SelectItem>
                                                    <SelectItem value="4WD con Bloqueo de Diferencial">4WD con Bloqueo de Diferencial</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="tipo_clutch"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Clutch</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Húmedo">Húmedo</SelectItem>
                                                    <SelectItem value="Seco">Seco</SelectItem>
                                                    <SelectItem value="Anti-rebote">Anti-rebote</SelectItem>
                                                    <SelectItem value="Automático Centrífugo">Automático Centrífugo</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Chasis y Frenos */}
                    <TabsContent value="chasis" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Chasis, Suspensión y Frenos</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="tipo_chasis"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Chasis</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Tipo viga">Tipo viga</SelectItem>
                                                    <SelectItem value="Tipo tubular">Tipo tubular</SelectItem>
                                                    <SelectItem value="Cuna de acero">Cuna de acero</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="suspension_delantera"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Suspensión Delantera</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar suspensión" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Horquilla Telescópica">Horquilla Telescópica</SelectItem>
                                                    <SelectItem value="Horquilla Invertida">Horquilla Invertida</SelectItem>
                                                    <SelectItem value="Doble brazo en A (Independiente)">Doble brazo en A (Independiente)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="suspension_trasera"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Suspensión Trasera</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar suspensión" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Monoamortiguador">Monoamortiguador</SelectItem>
                                                    <SelectItem value="Doble Amortiguador">Doble Amortiguador</SelectItem>
                                                    <SelectItem value="Brazo oscilante con doble amortiguador">Brazo oscilante con doble amortiguador</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="freno_delantero_tipo"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Freno Delantero</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Tambor">Tambor</SelectItem>
                                                    <SelectItem value="Disco Hidráulico">Disco Hidráulico</SelectItem>
                                                    <SelectItem value="Disco Ventilado">Disco Ventilado</SelectItem>
                                                    <SelectItem value="Doble Disco Hidráulico">Doble Disco Hidráulico</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="freno_trasero_tipo"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Freno Trasero</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Tambor">Tambor</SelectItem>
                                                    <SelectItem value="Disco Hidráulico">Disco Hidráulico</SelectItem>
                                                    <SelectItem value="Disco Ventilado">Disco Ventilado</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="tecnologia_frenado"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tecnología de Frenado</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tecnología" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="ABS Dual Channel">ABS Dual Channel</SelectItem>
                                                    <SelectItem value="ABS Single Channel">ABS Single Channel</SelectItem>
                                                    <SelectItem value="CBS">CBS</SelectItem>
                                                    <SelectItem value="Ninguno">Ninguno</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Dimensiones */}
                    <TabsContent value="dimensiones" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Dimensiones y Capacidades</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="peso_seco_kg"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Peso Seco (kg)</FormLabel>
                                            <FormControl>
                                                <Input type="number" step="0.01" placeholder="Ej: 185.5" {...field} value={field.value || ''} onChange={e => field.onChange(e.target.valueAsNumber)} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="capacidad_tanque_galones"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Capacidad del Tanque (galones)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: 3.5" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="capacidad_carga_kg"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Capacidad de Carga (kg)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: 150" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="dimensiones_largo_ancho_alto"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Dimensiones (Largo x Ancho x Alto)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: 2150mm x 1150mm x 1200mm" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="distancia_suelo_mm"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Distancia al Suelo (mm)</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: 250" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="anio_fabricacion_modelo"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Año de Fabricación/Modelo</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="Ej: 2024" {...field} value={field.value || ''} onChange={e => field.onChange(e.target.valueAsNumber)} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="medida_neumatico_delantero"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Medida Neumático Delantero</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: 110/70-17 o 25x8-12" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="medida_neumatico_trasero"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Medida Neumático Trasero</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: 140/75-17 o 25x10-12" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="tipo_rin"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Rín</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: Aleación, Radios de alambre" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Equipamiento */}
                    <TabsContent value="equipamiento" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Equipamiento y Otros</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="norma_emisiones"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Norma de Emisiones</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar norma" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Euro 3">Euro 3</SelectItem>
                                                    <SelectItem value="Euro 4">Euro 4</SelectItem>
                                                    <SelectItem value="Euro 5">Euro 5</SelectItem>
                                                    <SelectItem value="EPA">EPA</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="posicion_manejo"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Posición de Manejo</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar posición" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Agresiva">Agresiva</SelectItem>
                                                    <SelectItem value="Ergonómica">Ergonómica</SelectItem>
                                                    <SelectItem value="Touring">Touring</SelectItem>
                                                    <SelectItem value="Trabajo / Utilitaria">Trabajo / Utilitaria</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="tipo_iluminacion"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Iluminación</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Halógeno">Halógeno</SelectItem>
                                                    <SelectItem value="LED">LED</SelectItem>
                                                    <SelectItem value="Mixto">Mixto</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="tipo_tablero"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Tipo de Tablero</FormLabel>
                                            <Select onValueChange={field.onChange} value={field.value || undefined}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar tipo" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="Analógico">Analógico</SelectItem>
                                                    <SelectItem value="Digital">Digital</SelectItem>
                                                    <SelectItem value="Mixto">Mixto</SelectItem>
                                                    <SelectItem value="Pantalla TFT / LCD">Pantalla TFT / LCD</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="material_construccion"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Material de Construcción</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Ej: Acero, Aluminio" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="nro_parte_fabricante"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Número de Parte del Fabricante</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Código original de fábrica" {...field} value={field.value || ''} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="md:col-span-2">
                                    <FormField
                                        control={form.control}
                                        name="extras_equipamiento"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Extras de Equipamiento</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Ej: Winche eléctrico, Bola de remolque, Defensas, Protectores de puños"
                                                        className="resize-none"
                                                        {...field}
                                                        value={field.value || ''}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <FormField
                                        control={form.control}
                                        name="modelos_compatibles"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Modelos Compatibles</FormLabel>
                                                <FormControl>
                                                    <Textarea
                                                        placeholder="Lista de modelos donde encaja esta pieza/vehículo"
                                                        className="resize-none"
                                                        {...field}
                                                        value={field.value || ''}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                {/* Botón de guardar solo al final, habilitado cuando los campos obligatorios estén completos */}
                <div className="sticky bottom-0 z-10 flex justify-end gap-4 bg-background/95 p-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <Button type="button" variant="outline" onClick={() => window.history.back()}>
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        disabled={!isFormValid()}
                        className={!isFormValid() ? 'opacity-50 cursor-not-allowed' : ''}
                    >
                        {isEditing ? 'Actualizar Ficha Técnica' : 'Crear Ficha Técnica'}
                    </Button>
                </div>

                {/* Mensaje de campos obligatorios flotante */}
                {!isFormValid() && (
                    <div className="fixed bottom-20 right-4 z-20 rounded-md bg-yellow-50 p-3 text-sm text-yellow-800 shadow-lg dark:bg-yellow-900/30 dark:text-yellow-200">
                        ⚠️ Completa los campos obligatorios (*) para guardar la ficha técnica
                    </div>
                )}
            </form>
        </Form>
    );
}