// producto-ficha-tecnica.tsx (versión mejorada)
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Cog,
    Wrench,
    Bike,
    Scale,
    Sparkles,
    Shield,
    Zap,
    Gauge,
    Disc,
    Fuel,
    Thermometer,
    Eye,
    Lightbulb,
    Droplet,
    Cpu
} from "lucide-react";
import React from "react";

interface Props {
    especificaciones: Record<string, any>;
}

const EXCLUIR = [
    "id", "producto_id", "created_at", "updated_at", "deleted_at",
    "created_by", "updated_by", "deleted_by"
];

const formatLabel = (texto: string): string => {
    const labels: Record<string, string> = {
        tipo_vehiculo: "Tipo de Vehículo",
        cilindraje: "Cilindraje",
        ciclo_motor: "Ciclo del Motor",
        tipo_motor: "Configuración",
        nro_valvulas: "Válvulas",
        potencia_maxima: "Potencia Máxima",
        torque_maximo: "Torque Máximo",
        alimentacion: "Alimentación",
        sistema_refrigeracion: "Refrigeración",
        sistema_encendido: "Encendido",
        tipo_transmision: "Transmisión",
        transmision_detalle: "Detalle Transmisión",
        transmision_final: "Transmisión Final",
        tipo_traccion: "Tracción",
        tipo_clutch: "Clutch",
        tipo_chasis: "Chasis",
        suspension_delantera: "Suspensión Delantera",
        suspension_trasera: "Suspensión Trasera",
        freno_delantero_tipo: "Freno Delantero",
        freno_trasero_tipo: "Freno Trasero",
        tecnologia_frenado: "Tecnología de Frenado",
        medida_neumatico_delantero: "Neumático Delantero",
        medida_neumatico_trasero: "Neumático Trasero",
        tipo_rin: "Tipo de Rin",
        peso_seco_kg: "Peso en Seco",
        capacidad_tanque_galones: "Capacidad Tanque",
        capacidad_carga_kg: "Capacidad Carga",
        dimensiones_largo_ancho_alto: "Dimensiones",
        distancia_suelo_mm: "Distancia al Suelo",
        anio_fabricacion_modelo: "Año Modelo",
        norma_emisiones: "Normativa Emisiones",
        posicion_manejo: "Posición Manejo",
        tipo_iluminacion: "Iluminación",
        tipo_tablero: "Tablero",
        extras_equipamiento: "Equipamiento Especial",
        material_construccion: "Material",
        nro_parte_fabricante: "N° Parte",
        modelos_compatibles: "Modelos Compatibles",
        origen_pais: "Origen"
    };
    return labels[texto] || texto.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const getCategoryIcon = (category: string) => {
    const icons: Record<string, any> = {
        motor: Cog,
        rendimiento: Zap,
        transmision: Wrench,
        frenos: Disc,
        suspension: Bike,
        dimensiones: Scale,
        equipamiento: Sparkles,
        iluminacion: Lightbulb,
        tecnologia: Cpu,
        seguridad: Shield,
        refrigeracion: Thermometer,
        combustible: Fuel,
        aceite: Droplet,
        visual: Eye
    };
    return icons[category] || Gauge;
};

const SpecItem = ({ label, value }: { label: string; value: string | number }) => (
    <div className="group relative overflow-hidden rounded-xl border bg-gradient-to-br from-background to-muted/30 p-4 transition-all hover:border-primary/50 hover:shadow-md">
        <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-primary/5 blur-xl group-hover:bg-primary/10" />
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
        </p>
        <p className="mt-1.5 text-base font-semibold text-foreground break-words">
            {value}
        </p>
    </div>
);

const SpecSection = ({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) => (
    <div className="space-y-4">
        <div className="flex items-center gap-2 border-b pb-2">
            <div className="rounded-lg bg-primary/10 p-1.5">
                <Icon className="h-4 w-4 text-primary" />
            </div>
            <h3 className="text-base font-semibold">{title}</h3>
            <Badge variant="secondary" className="ml-auto text-xs">
                {React.Children.count(children)}
            </Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {children}
        </div>
    </div>
);

export default function ProductoFichaTecnica({ especificaciones }: Props) {
    const items = Object.entries(especificaciones)
        .filter(([key, value]) => !EXCLUIR.includes(key) && value !== null && value !== "")
        .map(([key, value]) => ({ key, label: formatLabel(key), value: String(value) }));

    if (items.length === 0) return null;

    // Clasificar items
    const categories = {
        motor: { title: "Motor", items: [] as typeof items, icon: Cog },
        rendimiento: { title: "Rendimiento", items: [] as typeof items, icon: Zap },
        transmision: { title: "Transmisión", items: [] as typeof items, icon: Wrench },
        frenos: { title: "Frenos y Suspensión", items: [] as typeof items, icon: Disc },
        dimensiones: { title: "Dimensiones", items: [] as typeof items, icon: Scale },
        equipamiento: { title: "Equipamiento", items: [] as typeof items, icon: Sparkles },
        fabricante: { title: "Fabricante", items: [] as typeof items, icon: Shield }
    };

    items.forEach(item => {
        const key = item.key.toLowerCase();
        if (key.includes('motor') || key.includes('cilindraje') || key.includes('ciclo') || key.includes('valvulas')) {
            categories.motor.items.push(item);
        } else if (key.includes('potencia') || key.includes('torque') || key.includes('alimentacion')) {
            categories.rendimiento.items.push(item);
        } else if (key.includes('transmision') || key.includes('traccion') || key.includes('clutch') || key.includes('chasis')) {
            categories.transmision.items.push(item);
        } else if (key.includes('freno') || key.includes('suspension') || key.includes('neumatico') || key.includes('rin')) {
            categories.frenos.items.push(item);
        } else if (key.includes('peso') || key.includes('capacidad') || key.includes('dimensiones') || key.includes('distancia')) {
            categories.dimensiones.items.push(item);
        } else if (key.includes('iluminacion') || key.includes('tablero') || key.includes('equipamiento') || key.includes('material') || key.includes('norma') || key.includes('posicion')) {
            categories.equipamiento.items.push(item);
        } else if (key.includes('origen') || key.includes('año') || key.includes('parte') || key.includes('compatible')) {
            categories.fabricante.items.push(item);
        }
    });

    const activeCategories = Object.entries(categories).filter(([_, cat]) => cat.items.length > 0);

    if (activeCategories.length === 0) {
        // Fallback: mostrar todo en una sola grid
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Cog className="h-5 w-5" />
                        Ficha Técnica
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {items.map((item) => (
                            <div key={item.key} className="rounded-lg border bg-muted/30 p-4">
                                <p className="text-xs uppercase text-muted-foreground">{item.label}</p>
                                <p className="mt-1 font-medium">{item.value}</p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="overflow-hidden">
            <CardHeader className="border-b bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-primary/20 p-2">
                            <Bike className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <CardTitle className="text-xl">Ficha Técnica</CardTitle>
                            <p className="text-xs text-muted-foreground">Especificaciones completas del vehículo</p>
                        </div>
                    </div>
                    <Badge variant="outline" className="gap-1">
                        <Sparkles className="h-3 w-3" />
                        {items.length} especificaciones
                    </Badge>
                </div>
            </CardHeader>

            <CardContent className="p-6">
                <Tabs defaultValue={activeCategories[0][0]} className="w-full">
                    <TabsList className="mb-6 grid w-full" style={{ gridTemplateColumns: `repeat(${activeCategories.length}, 1fr)` }}>
                        {activeCategories.map(([key, cat]) => (
                            <TabsTrigger key={key} value={key} className="gap-2 text-xs sm:text-sm">
                                {React.createElement(getCategoryIcon(key), { className: "h-3 w-3 sm:h-4 sm:w-4" })}
                                <span className="hidden sm:inline">{cat.title}</span>
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    {activeCategories.map(([key, cat]) => (
                        <TabsContent key={key} value={key} className="space-y-4">
                            <SpecSection title={cat.title} icon={getCategoryIcon(key)}>
                                {cat.items.map((item) => (
                                    <SpecItem key={item.key} label={item.label} value={item.value} />
                                ))}
                            </SpecSection>
                        </TabsContent>
                    ))}
                </Tabs>
            </CardContent>
        </Card>
    );
}