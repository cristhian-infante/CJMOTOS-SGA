import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, Building2, Contact2, Globe2, Landmark, Mail, MessageCircle, Phone, Save, Ship, User, Wallet, Zap } from 'lucide-react';
import { Categoria, Marca, Proveedor, Sucursal } from '../types/proveedores';
import { useEffect } from 'react';
import { toast } from 'sonner';

interface Props {
    proveedor?: Proveedor;
    marcas: Marca[];
    categorias: Categoria[];
    sucursales: Sucursal[];
}

export default function FormularioProveedor({ proveedor, marcas, categorias, sucursales }: Props) {
    const isEditing = !!proveedor;
    const { flash } = usePage().props as any;
    const { data, setData, post, put, processing, errors } = useForm({
        ruc: proveedor?.ruc ?? '',
        razon_social: proveedor?.razon_social ?? '',
        nombre_comercial: proveedor?.nombre_comercial ?? '',
        tipo_persona: proveedor?.tipo_persona ?? 'juridica',
        representante_legal: proveedor?.representante_legal ?? '',
        codigo_contribuyente: proveedor?.codigo_contribuyente ?? '',
        clasificacion: proveedor?.clasificacion ?? 'nacional',
        pais_origen: proveedor?.pais_origen ?? 'Perú',
        contacto_nombre: proveedor?.contacto_nombre ?? '',
        correo: proveedor?.correo ?? '',
        telefono: proveedor?.telefono ?? '',
        whatsapp: proveedor?.whatsapp ?? '',
        direccion: proveedor?.direccion ?? '',
        web: proveedor?.web ?? '',
        moneda_contrato: proveedor?.moneda_contrato ?? 'PEN',
        condicion_pago: proveedor?.condicion_pago ?? 'contado',
        plazo_credito_dias: proveedor?.plazo_credito_dias ?? 0,
        descuento_volumen_porcentaje: proveedor?.descuento_volumen_porcentaje ?? '0.00',
        ajuste_tipo_cambio: proveedor?.ajuste_tipo_cambio ?? false,
        banco: proveedor?.banco ?? '',
        numero_cuenta: proveedor?.numero_cuenta ?? '',
        tipo_cuenta: proveedor?.tipo_cuenta ?? 'corriente',
        cci: proveedor?.cci ?? '',
        es_importador_directo: proveedor?.es_importador_directo ?? false,
        incoterm: proveedor?.incoterm ?? '',
        codigo_aduanero: proveedor?.codigo_aduanero ?? '',
        numero_partida_arancelaria: proveedor?.numero_partida_arancelaria ?? '',
        puerto_embarque: proveedor?.puerto_embarque ?? '',
        puerto_llegada: proveedor?.puerto_llegada ?? '',
        tiempo_entrega_dias: proveedor?.tiempo_entrega_dias ?? 0,
        stock_minimo_compra: proveedor?.stock_minimo_compra ?? 0,
        es_fabricante: proveedor?.es_fabricante ?? false,
        es_distribuidor: proveedor?.es_distribuidor ?? true,
        certificacion_calidad: proveedor?.certificacion_calidad ?? false,
        politica_devolucion_dias: proveedor?.politica_devolucion_dias ?? 7,
        fecha_ultima_auditoria_calidad: proveedor?.fecha_ultima_auditoria_calidad ?? '',
        fecha_certificacion_iso: proveedor?.fecha_certificacion_iso ?? '',
        esta_activo: proveedor?.esta_activo ?? true,
        observaciones: proveedor?.observaciones ?? '',
        marcas_ids: proveedor?.marcas_suministradas_ids ?? [],
        categorias_ids: proveedor?.categorias_suministradas_ids ?? [],
        sucursales_ids: proveedor?.sucursales_cobertura_ids ?? [],
    });

    useEffect(() => {
        if (flash.success) {
            toast.success(flash.success);
        }
        if (flash.error) {
            toast.error(flash.error);
        }
    }, [flash])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            put(route('proveedores.update', proveedor.slug));
        } else {
            post(route('proveedores.store'));
        }
    };

    const handleToggleId = (arrayName: 'marcas_ids' | 'categorias_ids' | 'sucursales_ids', id: number) => {
        const currentIds = data[arrayName];
        const newIds = currentIds.includes(id) ? currentIds.filter((item) => item !== id) : [...currentIds, id];
        setData(arrayName, newIds);
    };

    const breadCrumbs = [
        { title: 'Panel de Control', href: route('dashboard') },
        { title: 'Personas', href: '#' },
        { title: 'Proveedores', href: route('proveedores.index') },
        { title: isEditing ? `Editar: ${proveedor.ruc}` : 'Nuevo Proveedor', href: '#' },
    ];

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title={isEditing ? 'Editar Proveedor' : 'Nuevo Proveedor'} />

            <form onSubmit={handleSubmit} className="flex flex-col bg-background">
                {/* TOP BAR - Fijo en scroll */}
                <div className="sticky top-0 z-50 border-b bg-background/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Link href={route('proveedores.index')}>
                                <Button type="button" variant="ghost" size="icon" className="rounded-full">
                                    <ArrowLeft size={20} />
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-base font-black tracking-tighter text-foreground uppercase sm:text-xl">
                                    {isEditing ? `Expediente: ${proveedor.ruc}` : 'Registro de Nuevo Proveedor'}
                                </h1>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant="outline" className="border-blue-500/50 bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                        SGA MAESTRO
                                    </Badge>
                                    <span className="text-[9px] font-bold tracking-widest text-muted-foreground uppercase sm:text-[10px]">
                                        CJ MOTOS S.A.C.
                                    </span>
                                </div>
                            </div>
                        </div>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-500 sm:px-8"
                        >
                            <Save className="mr-2 h-4 w-4" /> {isEditing ? 'GUARDAR' : 'REGISTRAR'}
                        </Button>
                    </div>
                </div>

                {/* Contenido principal - scroll natural */}
                <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-7xl space-y-6">
                        {/* Layout: columna en móvil, fila en desktop */}
                        <div className="flex flex-col gap-6 lg:flex-row">
                            {/* COLUMNA IZQUIERDA - Formulario */}
                            <div className="flex-1 space-y-6">
                                {/* Sección 1: Datos Legales */}
                                <section className="space-y-4">
                                    <div className="flex items-center gap-3 border-l-4 border-blue-600 pl-3">
                                        <Building2 className="text-blue-500" size={20} />
                                        <h2 className="text-base font-black tracking-tight text-foreground uppercase sm:text-lg">
                                            Información Legal e Identidad
                                        </h2>
                                    </div>
                                    <div className="grid grid-cols-1 gap-4 rounded-2xl border bg-card p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-12">
                                        <div className="space-y-2 sm:col-span-1 lg:col-span-3">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">RUC</Label>
                                            <Input
                                                maxLength={11}
                                                className={cn(
                                                    'h-11 font-mono text-base',
                                                    errors.ruc && 'border-red-500',
                                                )}
                                                value={data.ruc}
                                                onChange={(e) => setData('ruc', e.target.value)}
                                            />
                                            {errors.ruc && <p className="text-[10px] font-bold text-red-500">{errors.ruc}</p>}
                                        </div>
                                        <div className="space-y-2 sm:col-span-1 lg:col-span-3">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Tipo de Entidad</Label>
                                            <Select
                                                value={data.tipo_persona}
                                                onValueChange={(v) => setData('tipo_persona', v as 'natural' | 'juridica')}
                                            >
                                                <SelectTrigger className="h-11">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="natural">Persona Natural</SelectItem>
                                                    <SelectItem value="juridica">Persona Jurídica</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2 sm:col-span-1 lg:col-span-3">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">País de Origen</Label>
                                            <div className="relative">
                                                <Globe2 className="absolute top-3 left-3 h-5 w-5 text-muted-foreground" />
                                                <Input
                                                    className="h-11 pl-10"
                                                    value={data.pais_origen}
                                                    onChange={(e) => setData('pais_origen', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2 sm:col-span-1 lg:col-span-3">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Clasificación</Label>
                                            <Select
                                                value={data.clasificacion}
                                                onValueChange={(v) => setData('clasificacion', v as 'local' | 'nacional' | 'internacional')}
                                            >
                                                <SelectTrigger className="h-11">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="local">Local</SelectItem>
                                                    <SelectItem value="nacional">Nacional</SelectItem>
                                                    <SelectItem value="internacional">Internacional</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2 sm:col-span-2 lg:col-span-8">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Razón Social</Label>
                                            <Input
                                                className="h-11 font-bold uppercase"
                                                value={data.razon_social}
                                                onChange={(e) => setData('razon_social', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2 sm:col-span-1 lg:col-span-4">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Representante Legal</Label>
                                            <Input
                                                className="h-11 uppercase"
                                                value={data.representante_legal}
                                                onChange={(e) => setData('representante_legal', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2 sm:col-span-1 lg:col-span-6">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Nombre Comercial</Label>
                                            <Input
                                                className="h-11"
                                                value={data.nombre_comercial}
                                                onChange={(e) => setData('nombre_comercial', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2 sm:col-span-1 lg:col-span-6">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Código de Contribuyente</Label>
                                            <Input
                                                className="h-11 font-mono"
                                                value={data.codigo_contribuyente}
                                                onChange={(e) => setData('codigo_contribuyente', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                </section>

                                {/* Sección 2: Ubicación y Contacto */}
                                <section className="space-y-4">
                                    <div className="flex items-center gap-3 border-l-4 border-purple-600 pl-3">
                                        <Globe2 className="text-purple-500" size={20} />
                                        <h2 className="text-base font-black tracking-tight text-foreground uppercase sm:text-lg">Ubicación y Contacto</h2>
                                    </div>
                                    <div className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Dirección</Label>
                                            <Input
                                                className="h-11"
                                                value={data.direccion}
                                                onChange={(e) => setData('direccion', e.target.value)}
                                                placeholder="Av. Principal 123, Lima, Perú"
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Teléfono</Label>
                                                <Input
                                                    className="h-11 font-mono"
                                                    value={data.telefono}
                                                    onChange={(e) => setData('telefono', e.target.value)}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Sitio Web</Label>
                                                <Input
                                                    className="h-11"
                                                    value={data.web}
                                                    onChange={(e) => setData('web', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Sección 3: Condiciones Comerciales y Tesorería */}
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <Card>
                                        <div className="flex items-center gap-3 border-b p-4">
                                            <Wallet className="text-amber-500" size={20} />
                                            <h3 className="text-sm font-black text-foreground uppercase">Condiciones Comerciales</h3>
                                        </div>
                                        <CardContent className="space-y-4 p-4">
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Moneda</Label>
                                                    <Select
                                                        value={data.moneda_contrato}
                                                        onValueChange={(v) => setData('moneda_contrato', v as 'PEN' | 'USD' | 'EUR' | 'CNY')}
                                                    >
                                                        <SelectTrigger className="h-10">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="PEN">Soles</SelectItem>
                                                            <SelectItem value="USD">Dólares</SelectItem>
                                                            <SelectItem value="EUR">Euros</SelectItem>
                                                            <SelectItem value="CNY">Yuan</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Método Pago</Label>
                                                    <Select
                                                        value={data.condicion_pago}
                                                        onValueChange={(v) => setData('condicion_pago', v as 'contado' | 'credito' | 'mixto')}
                                                    >
                                                        <SelectTrigger className="h-10">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="contado">Contado</SelectItem>
                                                            <SelectItem value="credito">Crédito</SelectItem>
                                                            <SelectItem value="mixto">Mixto</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            {data.condicion_pago === 'credito' && (
                                                <div className="space-y-2">
                                                    <Label className="text-[10px] font-bold text-orange-500 uppercase">Plazo (días)</Label>
                                                    <Input
                                                        type="number"
                                                        className="font-mono text-orange-600 dark:text-orange-400"
                                                        value={data.plazo_credito_dias}
                                                        onChange={(e) => setData('plazo_credito_dias', parseInt(e.target.value) || 0)}
                                                    />
                                                </div>
                                            )}
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Dto. Volumen (%)</Label>
                                                <Input
                                                    type="number"
                                                    step="0.01"
                                                    className="font-mono text-cyan-600 dark:text-cyan-400"
                                                    value={data.descuento_volumen_porcentaje}
                                                    onChange={(e) => setData('descuento_volumen_porcentaje', e.target.value)}
                                                />
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border bg-muted/50 p-3">
                                                <div>
                                                    <Label className="text-xs font-bold text-foreground">Ajuste por T.C.</Label>
                                                    <p className="text-[9px] text-muted-foreground">Vincular precios</p>
                                                </div>
                                                <Switch checked={data.ajuste_tipo_cambio} onCheckedChange={(c) => setData('ajuste_tipo_cambio', c)} />
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <div className="flex items-center gap-3 border-b p-4">
                                            <Landmark className="text-purple-500" size={20} />
                                            <h3 className="text-sm font-black text-foreground uppercase">Tesorería y Pagos</h3>
                                        </div>
                                        <CardContent className="space-y-4 p-4">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Banco / Tipo</Label>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <Input
                                                        placeholder="Banco"
                                                        className="h-10"
                                                        value={data.banco}
                                                        onChange={(e) => setData('banco', e.target.value)}
                                                    />
                                                    <Select
                                                        value={data.tipo_cuenta}
                                                        onValueChange={(v) => setData('tipo_cuenta', v as 'corriente' | 'ahorros')}
                                                    >
                                                        <SelectTrigger className="h-10">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="corriente">Corriente</SelectItem>
                                                            <SelectItem value="ahorros">Ahorros</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">N° Cuenta / CCI</Label>
                                                <Input
                                                    className="font-mono text-xs tracking-widest"
                                                    value={data.numero_cuenta}
                                                    onChange={(e) => setData('numero_cuenta', e.target.value)}
                                                />
                                                <Input
                                                    className="font-mono text-xs tracking-widest text-purple-600 dark:text-purple-400"
                                                    placeholder="CCI Interbancario"
                                                    value={data.cci}
                                                    onChange={(e) => setData('cci', e.target.value)}
                                                />
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Sección 4: Control de Calidad */}
                                <Card>
                                    <div className="flex items-center gap-3 border-b p-4">
                                        <Zap className="text-cyan-500" size={20} />
                                        <h3 className="text-sm font-black text-foreground uppercase">Control de Calidad</h3>
                                    </div>
                                    <CardContent className="space-y-4 p-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Política de Devolución (días)</Label>
                                            <Input
                                                type="number"
                                                className="text-foreground"
                                                value={data.politica_devolucion_dias}
                                                onChange={(e) => setData('politica_devolucion_dias', parseInt(e.target.value) || 7)}
                                            />
                                        </div>
                                        <div className="flex items-center justify-between rounded-xl border bg-muted/50 p-3">
                                            <div>
                                                <Label className="text-xs font-bold text-foreground">Certificación de Calidad</Label>
                                                <p className="text-[9px] text-muted-foreground">¿Cuenta con certificaciones?</p>
                                            </div>
                                            <Switch
                                                checked={data.certificacion_calidad}
                                                onCheckedChange={(c) => setData('certificacion_calidad', c)}
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Última Auditoría</Label>
                                                <Input
                                                    type="date"
                                                    className="text-foreground"
                                                    value={data.fecha_ultima_auditoria_calidad}
                                                    onChange={(e) => setData('fecha_ultima_auditoria_calidad', e.target.value)}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Certificación ISO</Label>
                                                <Input
                                                    type="date"
                                                    className="text-foreground"
                                                    value={data.fecha_certificacion_iso}
                                                    onChange={(e) => setData('fecha_certificacion_iso', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Sección 5: Operaciones Internacionales */}
                                <section className={cn('space-y-4', !data.es_importador_directo && 'opacity-50')}>
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-l-4 border-emerald-600 pl-3">
                                        <div className="flex items-center gap-3">
                                            <Ship className="text-emerald-500" size={20} />
                                            <h2 className="text-base font-black tracking-tight text-foreground uppercase sm:text-lg">
                                                Operaciones Internacionales
                                            </h2>
                                        </div>
                                        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1">
                                            <Label className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase">Activar Aduanas</Label>
                                            <Switch
                                                checked={data.es_importador_directo}
                                                onCheckedChange={(c) => setData('es_importador_directo', c)}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 gap-4 rounded-2xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Incoterm</Label>
                                            <Select
                                                value={data.incoterm}
                                                onValueChange={(v) => setData('incoterm', v)}
                                                disabled={!data.es_importador_directo}
                                            >
                                                <SelectTrigger className="h-10">
                                                    <SelectValue placeholder="Seleccionar" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="FOB">FOB</SelectItem>
                                                    <SelectItem value="CIF">CIF</SelectItem>
                                                    <SelectItem value="EXW">EXW</SelectItem>
                                                    <SelectItem value="FCA">FCA</SelectItem>
                                                    <SelectItem value="CPT">CPT</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Código Aduanero</Label>
                                            <Input
                                                disabled={!data.es_importador_directo}
                                                className="h-10 font-mono"
                                                value={data.codigo_aduanero}
                                                onChange={(e) => setData('codigo_aduanero', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Partida Arancelaria</Label>
                                            <Input
                                                disabled={!data.es_importador_directo}
                                                className="h-10 font-mono"
                                                value={data.numero_partida_arancelaria}
                                                onChange={(e) => setData('numero_partida_arancelaria', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Puerto Embarque</Label>
                                            <Input
                                                disabled={!data.es_importador_directo}
                                                className="h-10"
                                                value={data.puerto_embarque}
                                                onChange={(e) => setData('puerto_embarque', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Puerto Llegada</Label>
                                            <Input
                                                disabled={!data.es_importador_directo}
                                                className="h-10"
                                                value={data.puerto_llegada}
                                                onChange={(e) => setData('puerto_llegada', e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Lead Time (días)</Label>
                                            <Input
                                                type="number"
                                                disabled={!data.es_importador_directo}
                                                className="h-10 font-mono"
                                                value={data.tiempo_entrega_dias}
                                                onChange={(e) => setData('tiempo_entrega_dias', parseInt(e.target.value) || 0)}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Stock Mín. Compra</Label>
                                            <Input
                                                type="number"
                                                disabled={!data.es_importador_directo}
                                                className="h-10 font-mono"
                                                value={data.stock_minimo_compra}
                                                onChange={(e) => setData('stock_minimo_compra', parseInt(e.target.value) || 0)}
                                            />
                                        </div>
                                    </div>
                                </section>

                                {/* Sección 6: Perfil Comercial */}
                                <Card>
                                    <CardContent className="space-y-3 p-4">
                                        <h4 className="text-xs font-bold text-foreground uppercase">Perfil del Proveedor</h4>
                                        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                                            <div className="flex flex-1 items-center justify-between rounded-xl border bg-muted/50 p-3">
                                                <Label className="text-xs font-bold text-foreground">Es Fabricante</Label>
                                                <Switch checked={data.es_fabricante} onCheckedChange={(c) => setData('es_fabricante', c)} />
                                            </div>
                                            <div className="flex flex-1 items-center justify-between rounded-xl border bg-muted/50 p-3">
                                                <Label className="text-xs font-bold text-foreground">Es Distribuidor</Label>
                                                <Switch checked={data.es_distribuidor} onCheckedChange={(c) => setData('es_distribuidor', c)} />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Sección 7: Observaciones */}
                                <Card>
                                    <div className="flex items-center gap-3 border-b p-4">
                                        <Contact2 className="text-muted-foreground" size={20} />
                                        <h3 className="text-sm font-black text-foreground uppercase">Observaciones</h3>
                                    </div>
                                    <CardContent className="p-4">
                                        <textarea
                                            className="w-full rounded-xl border bg-background p-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-blue-500 focus:outline-none"
                                            rows={4}
                                            value={data.observaciones}
                                            onChange={(e) => setData('observaciones', e.target.value)}
                                            placeholder="Información adicional, restricciones, condiciones especiales..."
                                        />
                                    </CardContent>
                                </Card>
                            </div>

                            {/* COLUMNA DERECHA - Sidebar (debajo en móvil) */}
                            <div className="w-full space-y-6 lg:w-[380px]">
                                {/* Enlace Directo */}
                                <div className="flex items-center gap-3 border-l-4 border-blue-600 pl-3">
                                    <Contact2 className="text-blue-500" size={20} />
                                    <h2 className="text-base font-black tracking-tight text-foreground uppercase sm:text-lg">Enlace Directo</h2>
                                </div>
                                <Card className="shadow-sm">
                                    <CardContent className="space-y-3 p-4">
                                        <div className="space-y-3">
                                            <div className="relative">
                                                <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    placeholder="Nombre Gestor"
                                                    className="h-10 pl-9 text-xs"
                                                    value={data.contacto_nombre}
                                                    onChange={(e) => setData('contacto_nombre', e.target.value)}
                                                />
                                            </div>

                                            <div className="relative">
                                                <Mail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    placeholder="Email"
                                                    className="h-10 pl-9 text-xs"
                                                    value={data.correo}
                                                    onChange={(e) => setData('correo', e.target.value)}
                                                />
                                            </div>

                                            <div className="relative">
                                                <Phone className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    placeholder="Teléfono"
                                                    className="h-10 pl-9 font-mono text-xs"
                                                    value={data.telefono}
                                                    onChange={(e) => setData('telefono', e.target.value)}
                                                />
                                            </div>

                                            <div className="relative">
                                                <MessageCircle className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                <Input
                                                    placeholder="WhatsApp"
                                                    className="h-10 pl-9 font-mono text-xs"
                                                    value={data.whatsapp}
                                                    onChange={(e) => setData('whatsapp', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Relaciones Maestro */}
                                <div className="space-y-4">
                                    <h4 className="flex items-center gap-2 text-[10px] font-black tracking-widest text-muted-foreground uppercase">
                                        <Zap size={14} className="text-blue-500" /> Relaciones Maestro
                                    </h4>
                                    <div className="space-y-5">
                                        {/* Marcas */}
                                        <div className="space-y-2">
                                            <Label className="text-[9px] font-bold text-blue-600 dark:text-blue-400 uppercase">Marcas Autorizadas</Label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {marcas.map((m) => (
                                                    <button
                                                        key={m.id}
                                                        type="button"
                                                        onClick={() => handleToggleId('marcas_ids', m.id)}
                                                        className={cn(
                                                            'rounded-xl border px-2 py-2 text-left text-[9px] font-bold transition-all sm:px-3 sm:text-[10px]',
                                                            data.marcas_ids.includes(m.id)
                                                                ? 'border-blue-500 bg-blue-600 text-white'
                                                                : 'border-border bg-card text-muted-foreground hover:border-muted-foreground',
                                                        )}
                                                    >
                                                        {m.nombre}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        {/* Categorías */}
                                        <div className="space-y-2">
                                            <Label className="text-[9px] font-bold text-purple-600 dark:text-purple-400 uppercase">Categorías</Label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {categorias.map((cat) => (
                                                    <button
                                                        key={cat.id}
                                                        type="button"
                                                        onClick={() => handleToggleId('categorias_ids', cat.id)}
                                                        className={cn(
                                                            'rounded-xl border px-2 py-2 text-left text-[9px] font-bold transition-all sm:px-3 sm:text-[10px]',
                                                            data.categorias_ids.includes(cat.id)
                                                                ? 'border-purple-500 bg-purple-600 text-white'
                                                                : 'border-border bg-card text-muted-foreground hover:border-muted-foreground',
                                                        )}
                                                    >
                                                        {cat.nombre}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        {/* Sucursales */}
                                        <div className="space-y-2">
                                            <Label className="text-[9px] font-bold text-amber-600 dark:text-amber-400 uppercase">Puntos de Abastecimiento</Label>
                                            <div className="space-y-2">
                                                {sucursales.map((s) => (
                                                    <div
                                                        key={s.id}
                                                        onClick={() => handleToggleId('sucursales_ids', s.id)}
                                                        className={cn(
                                                            'flex cursor-pointer items-center justify-between rounded-xl border p-2 transition-all sm:p-3',
                                                            data.sucursales_ids.includes(s.id)
                                                                ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30'
                                                                : 'border-border bg-card opacity-70 hover:border-muted-foreground',
                                                        )}
                                                    >
                                                        <span className={cn(
                                                            "text-[9px] font-bold uppercase sm:text-[10px]",
                                                            data.sucursales_ids.includes(s.id) ? "text-amber-700 dark:text-amber-400" : "text-foreground"
                                                        )}>
                                                            {s.nombre}
                                                        </span>
                                                        <div
                                                            className={cn(
                                                                'relative h-5 w-10 rounded-full transition-all',
                                                                data.sucursales_ids.includes(s.id) ? 'bg-amber-500' : 'bg-muted-foreground/30',
                                                            )}
                                                        >
                                                            <div
                                                                className={cn(
                                                                    'absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all',
                                                                    data.sucursales_ids.includes(s.id) ? 'right-0.5' : 'left-0.5',
                                                                )}
                                                            />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </AppLayout>
    );
}