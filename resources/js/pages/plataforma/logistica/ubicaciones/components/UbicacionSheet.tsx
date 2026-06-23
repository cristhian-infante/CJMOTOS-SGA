import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm, router, usePage } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { Ubicaciones } from '../types';
import { toast } from 'sonner';
import { usePermission } from '@/hooks/usePermission';

interface UbicacionSheetProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    ubicacion?: Ubicaciones | null;
    sucursales: Array<{ id: number; nombre: string }>;
}

export function UbicacionSheet({ open, setOpen, ubicacion, sucursales }: UbicacionSheetProps) {
    const isEditing = !!ubicacion;
    const [isSubmitting, setIsSubmitting] = useState(false);

    const perms = usePermission();
    const canViewAllUbicaciones = perms.hasPerm("ubicaciones.view");

    // Obtener el ID de la sucursal del usuario autenticado
    const { auth } = usePage().props as any;
    const userSucursalId = auth.user?.sucursal_id?.toString() || '';

    const { data, setData, errors, reset, clearErrors } = useForm({
        sucursal_id: '',
        codigo_barras: '',
        pasillo: '',
        rack: '',
        nivel: '',
        tipo_almacenamiento: 'REPUESTOS',
        capacidad_volumetrica: '',
        estado: 'LIBRE',
    });

    // Generar código de barras automáticamente basado en pasillo, rack y nivel
    const generatedCodigoBarras = useMemo(() => {
        const { pasillo, rack, nivel } = data;

        // Si faltan campos, no generar
        if (!pasillo || !rack || !nivel) {
            return '';
        }

        // Generar el código siempre (tanto para crear como para editar)
        return `${pasillo}-${rack}-${nivel.toString().padStart(2, '0')}`.toUpperCase();
    }, [data.pasillo, data.rack, data.nivel]);

    // Actualizar el código de barras cuando cambien los campos
    useEffect(() => {
        if (generatedCodigoBarras) {
            setData('codigo_barras', generatedCodigoBarras);
        }
    }, [generatedCodigoBarras, setData]);

    // Sincronizar datos del formulario al abrir/editar
    useEffect(() => {
        if (open) {
            setIsSubmitting(false);
            if (ubicacion) {
                setData({
                    sucursal_id: ubicacion.sucursal_id?.toString() || '',
                    codigo_barras: ubicacion.codigo_barras || '',
                    pasillo: ubicacion.pasillo || '',
                    rack: ubicacion.rack || '',
                    nivel: ubicacion.nivel?.toString() || '',
                    tipo_almacenamiento: ubicacion.tipo_almacenamiento || 'REPUESTOS',
                    capacidad_volumetrica: ubicacion.capacidad_volumetrica?.toString() || '',
                    estado: ubicacion.estado || 'LIBRE',
                });
            } else {
                reset();
                clearErrors();

                // Si NO puede ver todas las ubicaciones, asignar su sucursal por defecto
                if (!canViewAllUbicaciones && userSucursalId) {
                    setData('sucursal_id', userSucursalId);
                }
            }
        }
    }, [ubicacion, open, setData, reset, clearErrors, canViewAllUbicaciones, userSucursalId]);

    // Filtrar sucursales según permisos
    const availableSucursales = useMemo(() => {
        if (canViewAllUbicaciones) {
            return sucursales; // Todas las sucursales
        }
        // Solo su sucursal
        return sucursales.filter(s => s.id.toString() === userSucursalId);
    }, [canViewAllUbicaciones, sucursales, userSucursalId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!data.sucursal_id) {
            toast.error('Por favor, seleccione una sucursal');
            return;
        }

        if (!data.pasillo || !data.rack || !data.nivel) {
            toast.error('Por favor, complete pasillo, rack y nivel');
            return;
        }

        setIsSubmitting(true);

        const submitData = {
            sucursal_id: parseInt(data.sucursal_id),
            codigo_barras: data.codigo_barras,
            pasillo: data.pasillo,
            rack: data.rack,
            nivel: parseInt(data.nivel),
            tipo_almacenamiento: data.tipo_almacenamiento,
            capacidad_volumetrica: data.capacidad_volumetrica ? parseFloat(data.capacidad_volumetrica) : null,
            estado: data.estado,
        };

        const url = isEditing
            ? route('ubicaciones.update', { ubicacion: ubicacion!.id })
            : route('ubicaciones.store');

        const method = isEditing ? 'put' : 'post';

        const loadingToastId = toast.loading(isEditing ? 'Actualizando ubicación...' : 'Creando ubicación...');

        router[method](url, submitData, {
            onSuccess: () => {
                toast.dismiss(loadingToastId);

                setIsSubmitting(false);
                setOpen(false);
                reset();
            },
            onError: (errors) => {
                toast.dismiss(loadingToastId);

                // Solo mostrar el error del controlador si existe
                const errorMsg = (errors as any)?.props?.flash?.error || (errors as any)?.message;
                if (errorMsg) {
                    toast.error(errorMsg);
                } else if (errors && Object.keys(errors).length > 0) {
                    // Mostrar error de validación
                    const firstError = Object.values(errors)[0];
                    if (firstError) toast.error(Array.isArray(firstError) ? firstError[0] : firstError as string);
                }

                setIsSubmitting(false);
            },
            preserveState: true,
            preserveScroll: true,
        });
    };

    const codigoBarrasPreview = useMemo(() => {
        if (data.pasillo && data.rack && data.nivel) {
            return `${data.pasillo}-${data.rack}-${data.nivel.padStart(2, '0')}`.toUpperCase();
        }
        return 'Complete pasillo, rack y nivel';
    }, [data.pasillo, data.rack, data.nivel]);

    return (
        <Sheet open={open} onOpenChange={(newOpen) => {
            if (!isSubmitting) {
                setOpen(newOpen);
                if (!newOpen) {
                    reset();
                    clearErrors();
                }
            }
        }}>
            <SheetContent className="overflow-y-auto sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>{isEditing ? 'Editar Ubicación' : 'Nueva Ubicación'}</SheetTitle>
                    <SheetDescription>
                        {isEditing
                            ? 'Actualiza la información de la ubicación en el almacén. Los cambios en pasillo, rack o nivel actualizarán automáticamente el código de barras.'
                            : 'Completa los datos para registrar una nueva ubicación. El código de barras se generará automáticamente.'}
                    </SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-6">
                    {/* Sucursal */}
                    <div className="grid gap-2">
                        <Label htmlFor="sucursal_id">
                            Sucursal *
                        </Label>
                        <Select
                            value={data.sucursal_id}
                            onValueChange={(value) => setData('sucursal_id', value)}
                            disabled={isSubmitting || !canViewAllUbicaciones}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccione una sucursal" />
                            </SelectTrigger>
                            <SelectContent>
                                {availableSucursales.map((sucursal) => (
                                    <SelectItem key={sucursal.id} value={sucursal.id.toString()}>
                                        {sucursal.nombre}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.sucursal_id && <p className="text-destructive text-xs font-medium">{errors.sucursal_id}</p>}
                    </div>

                    {/* Ubicación: Pasillo y Rack */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="pasillo">
                                Pasillo <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="pasillo"
                                value={data.pasillo}
                                onChange={(e) => setData('pasillo', e.target.value.toUpperCase())}
                                placeholder="Ej: A"
                                maxLength={10}
                                className="uppercase"
                                disabled={isSubmitting}
                            />
                            {errors.pasillo && <p className="text-destructive text-xs">{errors.pasillo}</p>}
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="rack">
                                Rack <span className="text-destructive">*</span>
                            </Label>
                            <Input
                                id="rack"
                                value={data.rack}
                                onChange={(e) => setData('rack', e.target.value.toUpperCase())}
                                placeholder="Ej: A1"
                                maxLength={10}
                                className="uppercase"
                                disabled={isSubmitting}
                            />
                            {errors.rack && <p className="text-destructive text-xs">{errors.rack}</p>}
                        </div>
                    </div>

                    {/* Nivel */}
                    <div className="grid gap-2">
                        <Label htmlFor="nivel">
                            Nivel <span className="text-destructive">*</span>
                        </Label>
                        <div className="flex gap-3 items-start">
                            <Input
                                id="nivel"
                                type="number"
                                value={data.nivel}
                                onChange={(e) => setData('nivel', e.target.value)}
                                placeholder="1"
                                min="1"
                                max="10"
                                className="w-24 text-center"
                                disabled={isSubmitting}
                            />
                            <div className="flex-1 text-xs text-muted-foreground self-center">
                                <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                    Nivel 1: Picking
                                </span>
                                <span className="mx-1">•</span>
                                <span className="inline-flex items-center rounded-md bg-gray-50 px-2 py-1 text-xs font-medium text-gray-600 dark:bg-gray-900/30 dark:text-gray-400">
                                    Nivel 2+: Reserva
                                </span>
                            </div>
                        </div>
                        {errors.nivel && <p className="text-destructive text-xs">{errors.nivel}</p>}
                    </div>

                    {/* Código de Barras (Auto-generado) */}
                    <div className="grid gap-2">
                        <Label htmlFor="codigo_barras">Código de Barras *</Label>
                        <div className="relative">
                            <Input
                                id="codigo_barras"
                                value={codigoBarrasPreview}
                                readOnly
                                className={`font-mono text-sm ${!isEditing && 'bg-muted'}`}
                                placeholder="Se generará automáticamente"
                            />
                            {!isEditing && !isSubmitting && (
                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                    <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                                </div>
                            )}
                        </div>
                        {errors.codigo_barras && <p className="text-destructive text-xs font-medium">{errors.codigo_barras}</p>}
                        <p className="text-xs text-muted-foreground">
                            {isEditing
                                ? 'El código de barras se actualizará automáticamente al modificar pasillo, rack o nivel'
                                : 'Formato automático: PASILLO-RACK-NIVEL (Ej: A-A1-01)'}
                        </p>
                    </div>

                    {/* Tipo de Almacenamiento */}
                    <div className="grid gap-2">
                        <Label htmlFor="tipo_almacenamiento">Tipo de Almacenamiento *</Label>
                        <Select
                            value={data.tipo_almacenamiento}
                            onValueChange={(value) => setData('tipo_almacenamiento', value)}
                            disabled={isSubmitting}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccione un tipo" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="VIN">Vehículos (VIN)</SelectItem>
                                <SelectItem value="REPUESTOS">Repuestos y Accesorios</SelectItem>
                                <SelectItem value="MIXTO">Mixto</SelectItem>
                            </SelectContent>
                        </Select>
                        {errors.tipo_almacenamiento && <p className="text-destructive text-xs font-medium">{errors.tipo_almacenamiento}</p>}
                    </div>

                    {/* Capacidad Volumétrica */}
                    <div className="grid gap-2">
                        <Label htmlFor="capacidad_volumetrica">Capacidad Volumétrica (m³)</Label>
                        <Input
                            id="capacidad_volumetrica"
                            type="number"
                            step="0.01"
                            value={data.capacidad_volumetrica}
                            onChange={(e) => setData('capacidad_volumetrica', e.target.value)}
                            placeholder="Ej: 2.5"
                            disabled={isSubmitting}
                        />
                        {errors.capacidad_volumetrica && <p className="text-destructive text-xs font-medium">{errors.capacidad_volumetrica}</p>}
                        <p className="text-xs text-muted-foreground">Espacio en metros cúbicos (opcional)</p>
                    </div>

                    {/* Estado de la Ubicación */}
                    {isEditing && (
                        <div className="grid gap-2">
                            <Label htmlFor="estado">Estado Físico</Label>
                            <Select
                                value={data.estado}
                                onValueChange={(value) => setData('estado', value)}
                                disabled={isSubmitting}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccione un estado" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="LIBRE">Libre</SelectItem>
                                    <SelectItem value="OCUPADO">Ocupado</SelectItem>
                                    <SelectItem value="RESERVADO">Reservado</SelectItem>
                                    <SelectItem value="BLOQUEADO">Bloqueado</SelectItem>
                                </SelectContent>
                            </Select>
                            {errors.estado && <p className="text-destructive text-xs font-medium">{errors.estado}</p>}
                        </div>
                    )}

                    {/* Advertencia para edición */}
                    {isEditing && (
                        <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/20 p-3 border border-yellow-200 dark:border-yellow-800">
                            <p className="text-xs text-yellow-800 dark:text-yellow-200 flex items-center gap-2">
                                <span>⚠️</span>
                                <span>Si modificas pasillo, rack o nivel, el código de barras se actualizará automáticamente</span>
                            </p>
                        </div>
                    )}

                    {/* Información generada automáticamente (solo lectura) */}
                    {isEditing && (
                        <div className="rounded-lg bg-muted p-3">
                            <p className="text-xs text-muted-foreground">Información del sistema:</p>
                            <div className="mt-1 space-y-1 text-xs">
                                <p>Creado: {ubicacion?.created_at ? new Date(ubicacion.created_at).toLocaleString() : '—'}</p>
                                <p>Creado por: {ubicacion?.creado_por?.nombres || ubicacion?.creado_por?.username || '—'}</p>
                            </div>
                        </div>
                    )}

                    {/* Footer con Botones */}
                    <SheetFooter className="mt-6 flex-row justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                            disabled={isSubmitting}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting || (!data.pasillo || !data.rack || !data.nivel)}
                            className="bg-blue-600 text-white hover:bg-blue-700"
                        >
                            {isSubmitting ? 'Guardando...' : isEditing ? 'Actualizar' : 'Registrar Ubicación'}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}