import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    Calendar,
    CheckCircle,
    Clock,
    Contact2,
    CreditCard,
    FileText,
    Globe2,
    Landmark,
    Mail,
    MapPin,
    Phone,
    Ship,
    Truck,
    User,
    Users,
    Wallet,
    XCircle,
    Zap,
} from 'lucide-react';
import { Proveedor } from '../components/Columns';

interface Props {
    proveedor: Proveedor;
}

export default function DetalleProveedor({ proveedor }: Props) {
    const breadCrumbs = [
        { title: 'Panel de Control', href: route('dashboard') },
        { title: 'Personas', href: '#' },
        { title: 'Proveedores', href: route('proveedores.index') },
        { title: `Ficha: ${proveedor.ruc}`, href: '#' },
    ];

    const getClasificacionInfo = () => {
        switch (proveedor.clasificacion) {
            case 'internacional':
                return { color: 'emerald', icon: Ship, text: 'Internacional' };
            case 'nacional':
                return { color: 'blue', icon: Truck, text: 'Nacional' };
            default:
                return { color: 'gray', icon: MapPin, text: 'Local' };
        }
    };

    const clasificacionInfo = getClasificacionInfo();
    const ClasificacionIcon = clasificacionInfo.icon;

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title={`Ficha: ${proveedor.razon_social}`} />

            <div className="flex h-[calc(100vh-64px)] flex-col overflow-hidden bg-background">
                {/* --- TOP BAR --- */}
                <div className="z-50 flex items-center justify-between border-b bg-background/90 px-8 py-4 backdrop-blur-md">
                    <div className="flex items-center gap-4">
                        <Link href={route('proveedores.index')}>
                            <Button type="button" variant="ghost" size="icon" className="rounded-full">
                                <ArrowLeft size={20} />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-xl font-black tracking-tighter text-foreground uppercase">Ficha de Proveedor</h1>
                            <div className="flex items-center gap-2">
                                <Badge variant="outline" className="border-blue-500/50 bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                    SGA MAESTRO
                                </Badge>
                                <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">{proveedor.razon_social}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <Badge
                            className={cn(
                                'px-4 py-2 text-[10px] font-bold uppercase',
                                proveedor.esta_activo
                                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                    : 'border-red-500/50 bg-red-500/10 text-red-600 dark:text-red-400',
                            )}
                            variant="outline"
                        >
                            {proveedor.esta_activo ? (
                                <>
                                    <CheckCircle className="mr-1 h-3 w-3" /> ACTIVO
                                </>
                            ) : (
                                <>
                                    <XCircle className="mr-1 h-3 w-3" /> INACTIVO
                                </>
                            )}
                        </Badge>
                    </div>
                </div>

                <ScrollArea className="flex-1">
                    <div className="mx-auto max-w-7xl space-y-6 p-8">
                        {/* --- HEADER CON INFORMACIÓN PRINCIPAL --- */}
                        <Card className="overflow-hidden rounded-3xl bg-gradient-to-r from-card to-background">
                            <CardContent className="p-6">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-2xl bg-blue-500/10 p-3">
                                                <Building2 className="h-8 w-8 text-blue-500" />
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-foreground uppercase">{proveedor.razon_social}</h2>
                                                {proveedor.nombre_comercial && <p className="text-sm text-muted-foreground">{proveedor.nombre_comercial}</p>}
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <Badge variant="secondary">RUC: {proveedor.ruc}</Badge>
                                            <Badge variant="secondary">
                                                {proveedor.tipo_persona === 'juridica' ? 'Persona Jurídica' : 'Persona Natural'}
                                            </Badge>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Calendar className="h-4 w-4" />
                                            <span>Registrado: {new Date(proveedor.created_at).toLocaleDateString('es-PE')}</span>
                                        </div>
                                        {proveedor.creado_por && (
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground/70">
                                                <User className="h-3 w-3" />
                                                <span>Creado por: {proveedor.creado_por.username}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            {/* --- COLUMNA IZQUIERDA (2/3) --- */}
                            <div className="space-y-6 lg:col-span-2">
                                {/* Información Legal */}
                                <Card>
                                    <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                        <Building2 className="h-5 w-5 text-blue-500" />
                                        <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">Información Legal</CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
                                        <div className="space-y-4">
                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Razón Social</Label>
                                                <p className="text-sm font-semibold text-foreground">{proveedor.razon_social}</p>
                                            </div>
                                            {proveedor.representante_legal && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Representante Legal</Label>
                                                    <p className="text-sm text-foreground">{proveedor.representante_legal}</p>
                                                </div>
                                            )}
                                            {proveedor.codigo_contribuyente && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Código de Contribuyente</Label>
                                                    <p className="font-mono text-sm text-foreground">{proveedor.codigo_contribuyente}</p>
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-4">
                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">País de Origen</Label>
                                                <div className="flex items-center gap-2">
                                                    <Globe2 className="h-4 w-4 text-muted-foreground" />
                                                    <p className="text-sm text-foreground">{proveedor.pais_origen || 'No especificado'}</p>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Clasificación</Label>
                                                <div className="mt-1">
                                                    <Badge
                                                        className={cn(
                                                            'inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold',
                                                            proveedor.clasificacion === 'internacional' &&
                                                            'border-emerald-500/50 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
                                                            proveedor.clasificacion === 'nacional' &&
                                                            'border-blue-500/50 bg-blue-500/10 text-blue-600 dark:text-blue-400',
                                                            proveedor.clasificacion === 'local' && 'border-muted-foreground/30 bg-muted/50 text-muted-foreground',
                                                        )}
                                                        variant="outline"
                                                    >
                                                        <ClasificacionIcon className="h-3 w-3" />
                                                        {clasificacionInfo.text}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Contacto */}
                                <Card>
                                    <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                        <Contact2 className="h-5 w-5 text-purple-500" />
                                        <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">Contacto y Ubicación</CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
                                        <div className="space-y-4">
                                            {proveedor.contacto_nombre && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Persona de Contacto</Label>
                                                    <p className="text-sm text-foreground">{proveedor.contacto_nombre}</p>
                                                </div>
                                            )}
                                            {proveedor.correo && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Correo Electrónico</Label>
                                                    <div className="flex items-center gap-2">
                                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                                        <a
                                                            href={`mailto:${proveedor.correo}`}
                                                            className="text-sm break-all text-blue-600 hover:underline dark:text-blue-400"
                                                        >
                                                            {proveedor.correo}
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                            {proveedor.telefono && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Teléfono</Label>
                                                    <div className="flex items-center gap-2">
                                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                                        <a
                                                            href={`tel:${proveedor.telefono}`}
                                                            className="text-sm text-foreground transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                                                        >
                                                            {proveedor.telefono}
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-4">
                                            {proveedor.whatsapp && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">WhatsApp</Label>
                                                    <div className="flex items-center gap-2">
                                                        <Phone className="h-4 w-4 text-green-500" />
                                                        <a
                                                            href={`https://wa.me/${proveedor.whatsapp.replace(/\D/g, '')}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-sm text-green-600 hover:underline dark:text-green-400"
                                                        >
                                                            {proveedor.whatsapp}
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                            {proveedor.web && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Sitio Web</Label>
                                                    <div className="flex items-center gap-2">
                                                        <Globe2 className="h-4 w-4 text-muted-foreground" />
                                                        <a
                                                            href={proveedor.web}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-sm break-all text-blue-600 hover:underline dark:text-blue-400"
                                                        >
                                                            {proveedor.web}
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {proveedor.direccion && (
                                            <div className="space-y-1 md:col-span-2">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Dirección</Label>
                                                <div className="flex items-start gap-2">
                                                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                                                    <p className="text-sm break-words text-foreground">{proveedor.direccion}</p>
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Condiciones Comerciales y Financieras */}
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <Card>
                                        <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                            <Wallet className="h-5 w-5 text-amber-500" />
                                            <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">
                                                Condiciones Comerciales
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4 p-6">
                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Moneda</Label>
                                                <p className="text-sm font-semibold text-foreground">
                                                    {proveedor.moneda_contrato === 'PEN' && 'Soles (S/)'}
                                                    {proveedor.moneda_contrato === 'USD' && 'Dólares ($)'}
                                                    {proveedor.moneda_contrato === 'EUR' && 'Euros (€)'}
                                                    {proveedor.moneda_contrato === 'CNY' && 'Yuan (¥)'}
                                                </p>
                                            </div>

                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Condición de Pago</Label>
                                                <p className="text-sm capitalize text-foreground">{proveedor.condicion_pago}</p>
                                            </div>

                                            {proveedor.condicion_pago === 'credito' && proveedor.plazo_credito_dias > 0 && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Plazo de Crédito</Label>
                                                    <p className="text-sm text-foreground">{proveedor.plazo_credito_dias} días</p>
                                                </div>
                                            )}

                                            {Number(proveedor.descuento_volumen_porcentaje) > 0 && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Descuento por Volumen</Label>
                                                    <p className="text-sm text-emerald-600 dark:text-emerald-400">{proveedor.descuento_volumen_porcentaje}%</p>
                                                </div>
                                            )}

                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Ajuste por Tipo de Cambio</Label>
                                                <div className="mt-1">
                                                    <Badge
                                                        className={cn(
                                                            'px-3 py-1 text-[11px] font-bold',
                                                            proveedor.ajuste_tipo_cambio
                                                                ? 'border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                                                : 'border-muted-foreground/30 bg-muted/50 text-muted-foreground',
                                                        )}
                                                    >
                                                        {proveedor.ajuste_tipo_cambio ? '✓ Activado' : '✗ Desactivado'}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card>
                                        <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                            <Landmark className="h-5 w-5 text-purple-500" />
                                            <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">Datos Bancarios</CardTitle>
                                        </CardHeader>
                                        <CardContent className="space-y-4 p-6">
                                            {proveedor.banco && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Banco</Label>
                                                    <p className="text-sm text-foreground">{proveedor.banco}</p>
                                                </div>
                                            )}
                                            {proveedor.numero_cuenta && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Número de Cuenta</Label>
                                                    <p className="font-mono text-sm text-foreground">{proveedor.numero_cuenta}</p>
                                                </div>
                                            )}
                                            {proveedor.tipo_cuenta && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">Tipo de Cuenta</Label>
                                                    <p className="text-sm capitalize text-foreground">{proveedor.tipo_cuenta}</p>
                                                </div>
                                            )}
                                            {proveedor.cci && (
                                                <div className="space-y-1">
                                                    <Label className="text-[10px] font-bold text-muted-foreground uppercase">CCI</Label>
                                                    <p className="font-mono text-sm text-purple-600 dark:text-purple-400">{proveedor.cci}</p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Operaciones Internacionales */}
                                {proveedor.es_importador_directo && (
                                    <Card className="border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-950/10">
                                        <CardHeader className="flex flex-row items-center gap-3 border-b border-emerald-500/20 p-6">
                                            <Ship className="h-5 w-5 text-emerald-500" />
                                            <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">
                                                Operaciones Internacionales
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
                                            <div className="space-y-4">
                                                {proveedor.incoterm && (
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">Incoterm</Label>
                                                        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{proveedor.incoterm}</p>
                                                    </div>
                                                )}
                                                {proveedor.codigo_aduanero && (
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">Código Aduanero</Label>
                                                        <p className="font-mono text-sm text-foreground">{proveedor.codigo_aduanero}</p>
                                                    </div>
                                                )}
                                                {proveedor.numero_partida_arancelaria && (
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">Partida Arancelaria</Label>
                                                        <p className="font-mono text-sm text-foreground">{proveedor.numero_partida_arancelaria}</p>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="space-y-4">
                                                {proveedor.puerto_embarque && (
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">Puerto de Embarque</Label>
                                                        <p className="text-sm text-foreground">{proveedor.puerto_embarque}</p>
                                                    </div>
                                                )}
                                                {proveedor.puerto_llegada && (
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">Puerto de Llegada</Label>
                                                        <p className="text-sm text-foreground">{proveedor.puerto_llegada}</p>
                                                    </div>
                                                )}
                                                {proveedor.tiempo_entrega_dias !== null && (
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">Lead Time</Label>
                                                        <p className="text-sm text-foreground">{proveedor.tiempo_entrega_dias} días</p>
                                                    </div>
                                                )}
                                                {proveedor.stock_minimo_compra !== null && (
                                                    <div className="space-y-1">
                                                        <Label className="text-[10px] font-bold text-muted-foreground uppercase">
                                                            Stock Mínimo de Compra
                                                        </Label>
                                                        <p className="text-sm text-foreground">{proveedor.stock_minimo_compra} unidades</p>
                                                    </div>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Observaciones */}
                                {proveedor.observaciones && (
                                    <Card>
                                        <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                            <FileText className="h-5 w-5 text-muted-foreground" />
                                            <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">Observaciones</CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-6">
                                            <p className="text-sm whitespace-pre-wrap text-foreground/80">{proveedor.observaciones}</p>
                                        </CardContent>
                                    </Card>
                                )}
                            </div>

                            {/* --- COLUMNA DERECHA (1/3) --- */}
                            <div className="space-y-6">
                                {/* Perfil Comercial */}
                                <Card>
                                    <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                        <Zap className="h-5 w-5 text-cyan-500" />
                                        <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">Perfil Comercial</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4 p-6">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-xs font-bold text-foreground">Es Fabricante</Label>
                                            <Badge variant={proveedor.es_fabricante ? 'default' : 'secondary'}>
                                                {proveedor.es_fabricante ? 'Sí' : 'No'}
                                            </Badge>
                                        </div>
                                        <Separator />
                                        <div className="flex items-center justify-between">
                                            <Label className="text-xs font-bold text-foreground">Es Distribuidor</Label>
                                            <Badge variant={proveedor.es_distribuidor ? 'default' : 'secondary'}>
                                                {proveedor.es_distribuidor ? 'Sí' : 'No'}
                                            </Badge>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Control de Calidad */}
                                <Card>
                                    <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                        <CheckCircle className="h-5 w-5 text-emerald-500" />
                                        <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">Control de Calidad</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4 p-6">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-xs font-bold text-foreground">Certificación de Calidad</Label>
                                            <Badge variant={proveedor.certificacion_calidad ? 'default' : 'secondary'}>
                                                {proveedor.certificacion_calidad ? 'Certificado' : 'No certificado'}
                                            </Badge>
                                        </div>
                                        <Separator />
                                        <div className="space-y-1">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Política de Devolución</Label>
                                            <p className="text-sm text-foreground">{proveedor.politica_devolucion_dias} días</p>
                                        </div>
                                        {proveedor.fecha_ultima_auditoria_calidad && (
                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Última Auditoría</Label>
                                                <p className="text-sm text-foreground">
                                                    {new Date(proveedor.fecha_ultima_auditoria_calidad).toLocaleDateString('es-PE')}
                                                </p>
                                            </div>
                                        )}
                                        {proveedor.fecha_certificacion_iso && (
                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Certificación ISO</Label>
                                                <p className="text-sm text-foreground">
                                                    {new Date(proveedor.fecha_certificacion_iso).toLocaleDateString('es-PE')}
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Marcas */}
                                {proveedor.marcas && proveedor.marcas.length > 0 && (
                                    <Card>
                                        <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                            <Users className="h-5 w-5 text-blue-500" />
                                            <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">
                                                Marcas Autorizadas
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-6">
                                            <div className="flex flex-wrap gap-2">
                                                {proveedor.marcas.map((marca) => (
                                                    <Badge key={marca.id} className="border-blue-500/50 bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                                        {marca.nombre}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Categorías */}
                                {proveedor.categorias && proveedor.categorias.length > 0 && (
                                    <Card>
                                        <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                            <CreditCard className="h-5 w-5 text-purple-500" />
                                            <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">Categorías</CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-6">
                                            <div className="flex flex-wrap gap-2">
                                                {proveedor.categorias.map((categoria) => (
                                                    <Badge key={categoria.id} className="border-purple-500/50 bg-purple-500/10 text-purple-600 dark:text-purple-400">
                                                        {categoria.nombre}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Sucursales Asociadas */}
                                {proveedor.sucursales && proveedor.sucursales.length > 0 && (
                                    <Card>
                                        <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                            <MapPin className="h-5 w-5 text-amber-500" />
                                            <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">
                                                Puntos de Abastecimiento
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-6">
                                            <div className="space-y-2">
                                                {proveedor.sucursales.map((sucursal) => (
                                                    <div key={sucursal.id} className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3">
                                                        <p className="text-xs font-bold text-foreground uppercase">{sucursal.nombre}</p>
                                                        {sucursal.direccion && <p className="mt-1 text-[10px] text-muted-foreground">{sucursal.direccion}</p>}
                                                    </div>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}

                                {/* Auditoría */}
                                <Card>
                                    <CardHeader className="flex flex-row items-center gap-3 border-b p-6">
                                        <Clock className="h-5 w-5 text-muted-foreground" />
                                        <CardTitle className="text-sm font-black tracking-wider text-foreground uppercase">Auditoría</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4 p-6">
                                        <div className="space-y-1">
                                            <Label className="text-[10px] font-bold text-muted-foreground uppercase">Creado</Label>
                                            <p className="text-xs text-muted-foreground">
                                                {new Date(proveedor.created_at).toLocaleString('es-PE')}
                                                {proveedor.creado_por && ` por ${proveedor.creado_por.username}`}
                                            </p>
                                        </div>
                                        {proveedor.updated_at !== proveedor.created_at && (
                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-muted-foreground uppercase">Actualizado</Label>
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(proveedor.updated_at).toLocaleString('es-PE')}
                                                    {proveedor.actualizado_por && ` por ${proveedor.actualizado_por.username}`}
                                                </p>
                                            </div>
                                        )}
                                        {proveedor.deleted_at && (
                                            <div className="space-y-1">
                                                <Label className="text-[10px] font-bold text-red-500 uppercase">Eliminado</Label>
                                                <p className="text-xs text-red-500">
                                                    {new Date(proveedor.deleted_at).toLocaleString('es-PE')}
                                                    {proveedor.eliminado_por && ` por ${proveedor.eliminado_por.username}`}
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </div>
                </ScrollArea>
            </div>
        </AppLayout>
    );
}