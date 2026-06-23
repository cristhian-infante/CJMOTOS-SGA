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
    FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { RUTE_PRODUCTS_PATHS } from '@/lib/paths';

// Esquema de validación
const productoSchema = z.object({
    codigo_sku: z.string().min(1, 'El código SKU es requerido').max(50),
    codigo_barras: z.string().max(100).nullable().optional(),
    nombre: z.string().min(1, 'El nombre es requerido').max(200),
    descripcion_corta: z.string().nullable().optional(),
    descripcion_detallada: z.string().nullable().optional(),
    categoria_id: z.number().min(1, 'Seleccione una categoría'),
    marca_id: z.number().min(1, 'Seleccione una marca'),
    precio_compra: z.number().min(0, 'El precio debe ser mayor o igual a 0'),
    precio_venta_publico: z.number().min(0, 'El precio debe ser mayor o igual a 0'),
    precio_mayorista: z.number().nullable().optional(),
    porcentaje_igv: z.number().min(0).max(100),
    unidad_medida: z.enum(['unidad', 'par', 'set', 'caja', 'litro', 'galon']),
    stock_minimo_alerta: z.number().min(0, 'El stock mínimo debe ser mayor o igual a 0'),
    es_vehiculo: z.boolean().default(false),
    maneja_lote: z.boolean().default(false),
    imagen_principal: z.string().nullable().optional(),
    esta_activo: z.boolean().default(true),
});

type ProductoFormValues = z.infer<typeof productoSchema>;

interface ProductoFormProps {
    initialData?: Partial<ProductoFormValues>;
    onSubmit: (data: ProductoFormValues) => void;
    isEditing?: boolean;
    categorias?: Array<{ id: number; nombre: string }>;
    marcas?: Array<{ id: number; nombre: string }>;
    isLoading?: boolean;
}

export default function ProductoForm({
    initialData = {},
    onSubmit,
    isEditing = false,
    categorias = [],
    marcas = [],
    isLoading = false,
}: ProductoFormProps) {
    const form = useForm<ProductoFormValues>({
        resolver: zodResolver(productoSchema),
        defaultValues: {
            codigo_sku: '',
            codigo_barras: null,
            nombre: '',
            descripcion_corta: null,
            descripcion_detallada: null,
            categoria_id: 0,
            marca_id: 0,
            precio_compra: 0,
            precio_venta_publico: 0,
            precio_mayorista: null,
            porcentaje_igv: 18,
            unidad_medida: 'unidad',
            stock_minimo_alerta: 2,
            es_vehiculo: false,
            maneja_lote: false,
            imagen_principal: null,
            esta_activo: true,
            ...initialData,
        },
    });

    const handleSubmit = (data: ProductoFormValues) => {
        onSubmit(data);
    };

    // Calcular precio con IGV automáticamente
    const precioCompra = form.watch('precio_compra');
    const porcentajeIGV = form.watch('porcentaje_igv');
    const precioConIGV = precioCompra * (1 + porcentajeIGV / 100);
    const imageProduct = form.watch('imagen_principal');
    const categoria_text = categorias?.find(categoria => categoria.id === form.watch('categoria_id'))?.nombre;
    const subPath = RUTE_PRODUCTS_PATHS[categoria_text] || RUTE_PRODUCTS_PATHS['Default'];
    const imageUrl = imageProduct ? `/storage/${subPath}/${imageProduct}` : '/storage/images/no-image.png';
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <Tabs defaultValue="basicos" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
                        <TabsTrigger value="basicos">Datos Básicos</TabsTrigger>
                        <TabsTrigger value="precios">Precios e Inventario</TabsTrigger>
                        <TabsTrigger value="configuracion">Configuración</TabsTrigger>
                        <TabsTrigger value="descripcion">Descripción</TabsTrigger>
                    </TabsList>

                    {/* Datos Básicos */}
                    <TabsContent value="basicos" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Información General</CardTitle>
                                <CardDescription>
                                    Datos principales del producto
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="codigo_sku"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                Código SKU <span className="text-red-500">*</span>
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Ej: MOTO-001"
                                                    {...field}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                Código único de identificación del producto
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="codigo_barras"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Código de Barras</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Ej: 750123456789"
                                                    {...field}
                                                    value={field.value || ''}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                Código de barras del producto (opcional)
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="nombre"
                                    render={({ field }) => (
                                        <FormItem className="md:col-span-2">
                                            <FormLabel>
                                                Nombre del Producto <span className="text-red-500">*</span>
                                            </FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Ej: Moto Cross 250cc"
                                                    {...field}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="categoria_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                Categoría <span className="text-red-500">*</span>
                                            </FormLabel>
                                            <Select
                                                onValueChange={(value) => field.onChange(parseInt(value))}
                                                value={field.value?.toString() || '0'}
                                                disabled={isLoading}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar categoría" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {categorias.map((categoria) => (
                                                        <SelectItem key={categoria.id} value={categoria.id.toString()}>
                                                            {categoria.nombre}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="marca_id"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>
                                                Marca <span className="text-red-500">*</span>
                                            </FormLabel>
                                            <Select
                                                onValueChange={(value) => field.onChange(parseInt(value))}
                                                value={field.value?.toString() || '0'}
                                                disabled={isLoading}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar marca" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {marcas.map((marca) => (
                                                        <SelectItem key={marca.id} value={marca.id.toString()}>
                                                            {marca.nombre}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="imagen_principal"
                                    render={({ field }) => (
                                        <FormItem className="md:col-span-2">
                                            <FormLabel>Imagen Principal</FormLabel>
                                            <FormControl>
                                                <ImageUpload
                                                    value={field.value}
                                                    onChange={field.onChange}
                                                    disabled={isLoading}
                                                    previewUrl={imageUrl || null}
                                                    maxSize={5}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Precios e Inventario */}
                    <TabsContent value="precios" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Precios e Inventario</CardTitle>
                                <CardDescription>
                                    Configuración de precios y control de inventario
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4 md:grid-cols-2">
                                <FormField
                                    control={form.control}
                                    name="precio_compra"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Precio de Compra</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    placeholder="0.00"
                                                    {...field}
                                                    onChange={e => field.onChange(parseFloat(e.target.value))}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="porcentaje_igv"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Porcentaje IGV (%)</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    placeholder="18.00"
                                                    {...field}
                                                    onChange={e => field.onChange(parseFloat(e.target.value))}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="md:col-span-2">
                                    <div className="rounded-md bg-muted p-3">
                                        <p className="text-sm font-medium">Precio con IGV: S/ {precioConIGV.toFixed(2)}</p>
                                        <p className="text-xs text-muted-foreground">
                                            Este es el precio total con el IGV incluido
                                        </p>
                                    </div>
                                </div>

                                <FormField
                                    control={form.control}
                                    name="precio_venta_publico"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Precio Venta Público</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    placeholder="0.00"
                                                    {...field}
                                                    onChange={e => field.onChange(parseFloat(e.target.value))}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="precio_mayorista"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Precio Mayorista</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    placeholder="0.00"
                                                    {...field}
                                                    value={field.value || ''}
                                                    onChange={e => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                Precio para ventas al por mayor (opcional)
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="unidad_medida"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Unidad de Medida</FormLabel>
                                            <Select
                                                onValueChange={field.onChange}
                                                value={field.value}
                                                disabled={isLoading}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Seleccionar unidad" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="unidad">Unidad</SelectItem>
                                                    <SelectItem value="par">Par</SelectItem>
                                                    <SelectItem value="set">Set</SelectItem>
                                                    <SelectItem value="caja">Caja</SelectItem>
                                                    <SelectItem value="litro">Litro</SelectItem>
                                                    <SelectItem value="galon">Galón</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="stock_minimo_alerta"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Stock Mínimo de Alerta</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="number"
                                                    placeholder="2"
                                                    {...field}
                                                    onChange={e => field.onChange(parseInt(e.target.value))}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                Cantidad mínima para generar alerta de stock bajo
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Configuración */}
                    <TabsContent value="configuracion" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Configuración Especial</CardTitle>
                                <CardDescription>
                                    Configuraciones adicionales del producto
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="es_vehiculo"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                            <div className="space-y-0.5">
                                                <FormLabel>Es Vehículo</FormLabel>
                                                <FormDescription>
                                                    Marcar si este producto es un vehículo (moto, cuatrimoto, etc.)
                                                </FormDescription>
                                            </div>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="maneja_lote"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                            <div className="space-y-0.5">
                                                <FormLabel>Maneja Lotes</FormLabel>
                                                <FormDescription>
                                                    El producto requiere control por lotes/fechas de vencimiento
                                                </FormDescription>
                                            </div>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="esta_activo"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                                            <div className="space-y-0.5">
                                                <FormLabel>Producto Activo</FormLabel>
                                                <FormDescription>
                                                    El producto estará disponible para la venta
                                                </FormDescription>
                                            </div>
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Descripción */}
                    <TabsContent value="descripcion" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Descripción del Producto</CardTitle>
                                <CardDescription>
                                    Información detallada del producto
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="descripcion_corta"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Descripción Corta</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Breve descripción del producto (máximo 500 caracteres)"
                                                    className="resize-none"
                                                    rows={3}
                                                    {...field}
                                                    value={field.value || ''}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                Aparecerá en las tarjetas de productos y búsquedas
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="descripcion_detallada"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Descripción Detallada</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Descripción completa del producto, características técnicas, etc."
                                                    className="resize-none"
                                                    rows={10}
                                                    {...field}
                                                    value={field.value || ''}
                                                    disabled={isLoading}
                                                />
                                            </FormControl>
                                            <FormDescription>
                                                Información detallada para la página del producto
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                {/* Botones de acción */}
                <div className="sticky bottom-0 z-10 flex justify-end gap-4 bg-background/95 p-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => window.history.back()}
                        disabled={isLoading}
                    >
                        Cancelar
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-foreground" />
                                Procesando...
                            </>
                        ) : (
                            isEditing ? 'Actualizar Producto' : 'Crear Producto'
                        )}
                    </Button>
                </div>
            </form>
        </Form>
    );
}