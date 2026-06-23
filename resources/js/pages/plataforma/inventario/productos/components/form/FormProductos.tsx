// components/form/FormProductos.tsx
import { useState, useEffect } from "react";
import { useForm } from "@inertiajs/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bike, Package, Save, ArrowLeft, Upload, X, Info, FileText } from "lucide-react";
import { Link } from "@inertiajs/react";
import { RUTE_PRODUCTS_PATHS } from "@/lib/paths";
import { TechnicalSheetForm } from "./TechnicalSheetForm";
import { SearchSelect } from "./components/ui/search-select";
import { Label } from "@/components/ui/label";

interface FormProductosProps {
    producto?: any;
    categorias?: any[];
    marcas?: any[];
}

export function FormProductos({ producto, categorias = [], marcas = [] }: FormProductosProps) {
    const isEditing = !!producto;
    const [isVehicle, setIsVehicle] = useState(producto?.es_vehiculo ?? false);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const { data, setData, post, put, processing, errors } = useForm({
        // Información básica
        codigo_sku: producto?.codigo_sku || "",
        codigo_barras: producto?.codigo_barras || "",
        nombre: producto?.nombre || "",
        descripcion_corta: producto?.descripcion_corta || "",
        descripcion_detallada: producto?.descripcion_detallada || "",
        categoria_id: producto?.categoria_id || "",
        marca_id: producto?.marca_id || "",
        porcentaje_igv: producto?.porcentaje_igv || "18.00",
        unidad_medida: producto?.unidad_medida || "unidad",
        stock_minimo_alerta: producto?.stock_minimo_alerta || 2,
        es_vehiculo: producto?.es_vehiculo ?? false,
        maneja_lote: producto?.maneja_lote ?? false,
        imagen_principal: null as File | null,

        // Ficha técnica (solo para vehículos)
        tipo_vehiculo: producto?.especificaciones?.tipo_vehiculo || "",
        cilindraje: producto?.especificaciones?.cilindraje || "",
        ciclo_motor: producto?.especificaciones?.ciclo_motor || "",
        tipo_motor: producto?.especificaciones?.tipo_motor || "",
        nro_valvulas: producto?.especificaciones?.nro_valvulas || "",
        potencia_maxima: producto?.especificaciones?.potencia_maxima || "",
        torque_maximo: producto?.especificaciones?.torque_maximo || "",
        alimentacion: producto?.especificaciones?.alimentacion || "",
        sistema_refrigeracion: producto?.especificaciones?.sistema_refrigeracion || "",
        sistema_encendido: producto?.especificaciones?.sistema_encendido || "",
        tipo_transmision: producto?.especificaciones?.tipo_transmision || "",
        transmision_detalle: producto?.especificaciones?.transmision_detalle || "",
        transmision_final: producto?.especificaciones?.transmision_final || "",
        tipo_traccion: producto?.especificaciones?.tipo_traccion || "",
        tipo_clutch: producto?.especificaciones?.tipo_clutch || "",
        tipo_chasis: producto?.especificaciones?.tipo_chasis || "",
        suspension_delantera: producto?.especificaciones?.suspension_delantera || "",
        suspension_trasera: producto?.especificaciones?.suspension_trasera || "",
        freno_delantero_tipo: producto?.especificaciones?.freno_delantero_tipo || "",
        freno_trasero_tipo: producto?.especificaciones?.freno_trasero_tipo || "",
        tecnologia_frenado: producto?.especificaciones?.tecnologia_frenado || "",
        medida_neumatico_delantero: producto?.especificaciones?.medida_neumatico_delantero || "",
        medida_neumatico_trasero: producto?.especificaciones?.medida_neumatico_trasero || "",
        tipo_rin: producto?.especificaciones?.tipo_rin || "",
        peso_seco_kg: producto?.especificaciones?.peso_seco_kg || "",
        capacidad_tanque_galones: producto?.especificaciones?.capacidad_tanque_galones || "",
        capacidad_carga_kg: producto?.especificaciones?.capacidad_carga_kg || "",
        dimensiones_largo_ancho_alto: producto?.especificaciones?.dimensiones_largo_ancho_alto || "",
        distancia_suelo_mm: producto?.especificaciones?.distancia_suelo_mm || "",
        anio_fabricacion_modelo: producto?.especificaciones?.anio_fabricacion_modelo || "",
        norma_emisiones: producto?.especificaciones?.norma_emisiones || "",
        posicion_manejo: producto?.especificaciones?.posicion_manejo || "",
        tipo_iluminacion: producto?.especificaciones?.tipo_iluminacion || "",
        tipo_tablero: producto?.especificaciones?.tipo_tablero || "",
        extras_equipamiento: producto?.especificaciones?.extras_equipamiento || "",
        material_construccion: producto?.especificaciones?.material_construccion || "",
        nro_parte_fabricante: producto?.especificaciones?.nro_parte_fabricante || "",
        modelos_compatibles: producto?.especificaciones?.modelos_compatibles || "",
        origen_pais: producto?.especificaciones?.origen_pais || "",
    });

    // Cargar vista previa de imagen si es edición
    useEffect(() => {
        if (producto?.imagen_principal && producto?.categoria?.nombre) {
            const subPath = RUTE_PRODUCTS_PATHS[producto.categoria.nombre] || RUTE_PRODUCTS_PATHS.Default;
            setPreviewImage(`/storage/${subPath}/${producto.imagen_principal}`);
        }
    }, [producto]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setData(name as any, value);
    };

    const handleSelectChange = (name: string, value: string) => {
        setData(name as any, value);
    };

    const handleSwitchChange = (name: string, checked: boolean) => {
        setData(name as any, checked);
        if (name === "es_vehiculo") {
            setIsVehicle(checked);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setData("imagen_principal", file);
            const reader = new FileReader();
            reader.onloadend = () => setPreviewImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setData("imagen_principal", null);
        setPreviewImage(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const submitData = new FormData();

        Object.entries(data).forEach(([key, value]) => {
            if (value !== null && value !== undefined && value !== "") {
                if (key === "imagen_principal" && value instanceof File) {
                    submitData.append(key, value);
                } else if (typeof value !== "object") {
                    submitData.append(key, String(value));
                }
            }
        });

        // Si no es vehículo, limpiar campos de ficha técnica
        if (!isVehicle) {
            const technicalFields = [
                "tipo_vehiculo", "cilindraje", "ciclo_motor", "tipo_motor", "nro_valvulas",
                "potencia_maxima", "torque_maximo", "alimentacion", "sistema_refrigeracion",
                "sistema_encendido", "tipo_transmision", "transmision_detalle", "transmision_final",
                "tipo_traccion", "tipo_clutch", "tipo_chasis", "suspension_delantera", "suspension_trasera",
                "freno_delantero_tipo", "freno_trasero_tipo", "tecnologia_frenado", "medida_neumatico_delantero",
                "medida_neumatico_trasero", "tipo_rin", "peso_seco_kg", "capacidad_tanque_galones",
                "capacidad_carga_kg", "dimensiones_largo_ancho_alto", "distancia_suelo_mm", "anio_fabricacion_modelo",
                "norma_emisiones", "posicion_manejo", "tipo_iluminacion", "tipo_tablero", "extras_equipamiento",
                "material_construccion", "nro_parte_fabricante", "modelos_compatibles", "origen_pais"
            ];
            technicalFields.forEach(field => submitData.set(field, ""));
        }

        if (isEditing) {
            submitData.append("_method", "PUT");
            post(route("productos.update", producto.id), {
                data: submitData as any,
                preserveScroll: true,
            });
        } else {
            post(route("productos.store"), {
                data: submitData as any,
                preserveScroll: true,
            });
        }
    };
    const categoriaOptions = categorias.map((cat) => ({
        value: String(cat.id),
        label: cat.nombre,
    }));

    const marcaOptions = marcas.map((marca) => ({
        value: String(marca.id),
        label: marca.nombre,
    }));

    const unidadOptions = [
        { value: "unidad", label: "Unidad" },
        { value: "par", label: "Par" },
        { value: "set", label: "Set" },
        { value: "caja", label: "Caja" },
        { value: "litro", label: "Litro" },
        { value: "galon", label: "Galón" },
    ];
    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Header con botones */}
            <div className="sticky top-0 z-10 flex items-center justify-between bg-background/95 backdrop-blur py-4">
                <Link href={route("productos.index")}>
                    <Button variant="ghost" type="button">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver
                    </Button>
                </Link>
                <Button type="submit" disabled={processing}>
                    <Save className="mr-2 h-4 w-4" />
                    {processing ? "Guardando..." : (isEditing ? "Actualizar" : "Crear")} Producto
                </Button>
            </div>

            {/* Pestañas - Solo 2 pestañas */}
            <Tabs defaultValue="basico" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
                    <TabsTrigger value="basico" className="gap-2">
                        <Info className="h-4 w-4" />
                        Información Básica
                    </TabsTrigger>
                    <TabsTrigger value="tecnica" className="gap-2" disabled={!isVehicle}>
                        <FileText className="h-4 w-4" />
                        Ficha Técnica
                    </TabsTrigger>
                </TabsList>

                {/* Pestaña: Información Básica */}
                <TabsContent value="basico" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                {isVehicle ? <Bike className="h-5 w-5" /> : <Package className="h-5 w-5" />}
                                Información General
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Código SKU *</Label>
                                <Input
                                    name="codigo_sku"
                                    value={data.codigo_sku}
                                    onChange={handleChange}
                                    placeholder="Ej: MOT-001"
                                    required
                                />
                                {errors.codigo_sku && <p className="text-sm text-red-500">{errors.codigo_sku}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label>Código de Barras</Label>
                                <Input
                                    name="codigo_barras"
                                    value={data.codigo_barras}
                                    onChange={handleChange}
                                    placeholder="Ej: MOT-HONDA-150"
                                />
                                {errors.codigo_barras && <p className="text-sm text-red-500">{errors.codigo_barras}</p>}
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label>Nombre *</Label>
                                <Input
                                    name="nombre"
                                    value={data.nombre}
                                    onChange={handleChange}
                                    placeholder="Ej: HONDA XR 150L"
                                    required
                                />
                                {errors.nombre && <p className="text-sm text-red-500">{errors.nombre}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label>Categoría *</Label>
                                <SearchSelect
                                    options={categoriaOptions}
                                    value={String(data.categoria_id)}
                                    onValueChange={(v) => setData("categoria_id", parseInt(v))}
                                    placeholder="Seleccionar categoría"
                                    searchPlaceholder="Buscar categoría..."
                                    emptyMessage="No se encontraron categorías"
                                />
                                {errors.categoria_id && <p className="text-sm text-red-500">{errors.categoria_id}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label>Marca *</Label>
                                <SearchSelect
                                    options={marcaOptions}
                                    value={String(data.marca_id)}
                                    onValueChange={(v) => setData("marca_id", parseInt(v))}
                                    placeholder="Seleccionar marca"
                                    searchPlaceholder="Buscar marca..."
                                    emptyMessage="No se encontraron marcas"
                                />
                                {errors.marca_id && <p className="text-sm text-red-500">{errors.marca_id}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label>Unidad de Medida</Label>
                                <SearchSelect
                                    options={unidadOptions}
                                    value={data.unidad_medida}
                                    onValueChange={(v) => setData("unidad_medida", v)}
                                    placeholder="Seleccionar unidad"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Porcentaje IGV (%)</Label>
                                <Input
                                    name="porcentaje_igv"
                                    type="number"
                                    step="0.01"
                                    value={data.porcentaje_igv}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Stock Mínimo Alerta</Label>
                                <Input
                                    name="stock_minimo_alerta"
                                    type="number"
                                    value={data.stock_minimo_alerta}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <Label>¿Es vehículo?</Label>
                                <Switch
                                    checked={data.es_vehiculo}
                                    onCheckedChange={(c) => handleSwitchChange("es_vehiculo", c)}
                                />
                            </div>

                            <div className="flex items-center justify-between">
                                <Label>¿Maneja lote?</Label>
                                <Switch
                                    checked={data.maneja_lote}
                                    onCheckedChange={(c) => handleSwitchChange("maneja_lote", c)}
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label>Descripción Corta</Label>
                                <Textarea
                                    name="descripcion_corta"
                                    value={data.descripcion_corta}
                                    onChange={handleChange}
                                    rows={2}
                                    placeholder="Breve descripción del producto"
                                />
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label>Descripción Detallada</Label>
                                <Textarea
                                    name="descripcion_detallada"
                                    value={data.descripcion_detallada}
                                    onChange={handleChange}
                                    rows={4}
                                    placeholder="Descripción completa del producto"
                                />
                            </div>

                            {/* Imagen */}
                            <div className="space-y-2 md:col-span-2">
                                <Label>Imagen Principal</Label>
                                <div className="flex items-center gap-4">
                                    {previewImage ? (
                                        <div className="relative">
                                            <img
                                                src={previewImage}
                                                alt="Preview"
                                                className="h-24 w-24 rounded-lg border object-cover"
                                            />
                                            <button
                                                type="button"
                                                onClick={removeImage}
                                                className="absolute -right-2 -top-2 rounded-full bg-red-500 p-0.5 text-white hover:bg-red-600"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-primary">
                                            <Upload className="h-6 w-6 text-muted-foreground" />
                                            <span className="text-xs text-muted-foreground">Subir</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="hidden"
                                            />
                                        </label>
                                    )}
                                    <p className="text-sm text-muted-foreground">
                                        Formatos permitidos: JPG, PNG, GIF. Tamaño máximo: 2MB
                                    </p>
                                </div>
                                {errors.imagen_principal && <p className="text-sm text-red-500">{errors.imagen_principal}</p>}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Pestaña: Ficha Técnica (solo vehículos) */}
                <TabsContent value="tecnica" className="space-y-6">
                    {isVehicle ? (
                        <TechnicalSheetForm
                            formData={data}
                            handleChange={handleChange}
                            handleSelectChange={handleSelectChange}
                        />
                    ) : (
                        <Card>
                            <CardContent className="py-8 text-center">
                                <Package className="mx-auto h-12 w-12 text-muted-foreground" />
                                <p className="mt-2 text-muted-foreground">
                                    Habilita "¿Es vehículo?" para acceder a la ficha técnica
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>
            </Tabs>
        </form>
    );
}