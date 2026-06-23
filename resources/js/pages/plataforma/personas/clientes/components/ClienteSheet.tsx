import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

// Definición de tipos basada en tu nueva migración
export interface Cliente {
    id?: number;
    tipo_documento: 'DNI' | 'RUC' | 'CE' | 'PASAPORTE';
    numero_documento: string;
    nombre_razon_social: string;
    apellido_paterno?: string | null;
    apellido_materno?: string | null;
    nombre_completo?: string;
    correo?: string | null;
    telefono?: string | null;
    direccion?: string | null;
    ciudad?: string | null;
    esta_activo: boolean;
}

interface ClienteSheetProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    cliente?: Cliente | null;
}

export function ClienteSheet({ open, setOpen, cliente }: ClienteSheetProps) {
    const isEditing = !!cliente;

    const { data, setData, post, put, errors, processing, reset, clearErrors } = useForm({
        tipo_documento: 'DNI' as 'DNI' | 'RUC' | 'CE' | 'PASAPORTE',
        numero_documento: '',
        nombre_razon_social: '',
        apellido_paterno: '',
        apellido_materno: '',
        correo: '',
        telefono: '',
        direccion: '',
        ciudad: '',
        esta_activo: true,
    });

    // Sincronizar datos del formulario al abrir/editar
    useEffect(() => {
        if (open) {
            if (cliente) {
                setData({
                    tipo_documento: cliente.tipo_documento || 'DNI',
                    numero_documento: cliente.numero_documento || '',
                    nombre_razon_social: cliente.nombre_razon_social || '',
                    apellido_paterno: cliente.apellido_paterno || '',
                    apellido_materno: cliente.apellido_materno || '',
                    correo: cliente.correo || '',
                    telefono: cliente.telefono || '',
                    direccion: cliente.direccion || '',
                    ciudad: cliente.ciudad || '',
                    esta_activo: cliente.esta_activo ?? true,
                });
            } else {
                reset();
                clearErrors();
            }
        }
    }, [cliente, open]);

    // Limpiar apellidos si cambia a RUC para mantener la integridad de los datos
    useEffect(() => {
        if (data.tipo_documento === 'RUC') {
            setData((prev) => ({
                ...prev,
                apellido_paterno: '',
                apellido_materno: '',
            }));
        }
    }, [data.tipo_documento]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const options = {
            onSuccess: () => setOpen(false),
            onError: (err: any) => console.error('Error al guardar cliente:', err),
            preserveState: true,
        };

        if (isEditing) {
            put(route('clientes.update', { cliente: cliente!.id }), options);
        } else {
            post(route('clientes.store'), options);
        }
    };

    const esEmpresa = data.tipo_documento === 'RUC';

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent className="overflow-y-auto sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>{isEditing ? 'Editar Cliente' : 'Nuevo Cliente'}</SheetTitle>
                    <SheetDescription>
                        {isEditing ? 'Actualiza la información del cliente.' : 'Completa los datos para registrar un cliente natural o jurídico.'}
                    </SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-6">
                    {/* Tipo de Documento */}
                    <div className="grid gap-2">
                        <Label htmlFor="tipo_documento">Tipo Documento *</Label>
                        <select
                            id="tipo_documento"
                            value={data.tipo_documento}
                            onChange={(e) => setData('tipo_documento', e.target.value as any)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <option value="DNI">DNI (Persona Natural)</option>
                            <option value="RUC">RUC (Empresa / Jurídico)</option>
                            <option value="CE">Carnet de Extranjería</option>
                            <option value="PASAPORTE">Pasaporte</option>
                        </select>
                        {errors.tipo_documento && <p className="text-destructive text-xs font-medium">{errors.tipo_documento}</p>}
                    </div>

                    {/* Número de Documento */}
                    <div className="grid gap-2">
                        <Label htmlFor="numero_documento">Número de Documento *</Label>
                        <Input
                            id="numero_documento"
                            value={data.numero_documento}
                            onChange={(e) => setData('numero_documento', e.target.value)}
                            placeholder={esEmpresa ? "Ej: 20123456789" : "Ej: 71234567"}
                            maxLength={esEmpresa ? 11 : 15}
                            onInput={(e) => {
                                // Bloquear letras si es DNI o RUC
                                if (['DNI', 'RUC'].includes(data.tipo_documento)) {
                                    e.currentTarget.value = e.currentTarget.value.replace(/\D/g, '');
                                }
                            }}
                        />
                        {errors.numero_documento && <p className="text-destructive text-xs font-medium">{errors.numero_documento}</p>}
                    </div>

                    {/* Nombre o Razón Social dinámico */}
                    <div className="grid gap-2">
                        <Label htmlFor="nombre_razon_social">
                            {esEmpresa ? 'Razón Social *' : 'Nombres *'}
                        </Label>
                        <Input
                            id="nombre_razon_social"
                            value={data.nombre_razon_social}
                            onChange={(e) => setData('nombre_razon_social', e.target.value)}
                            placeholder={esEmpresa ? "Ej: Inversiones Motores S.A.C." : "Ej: Juan Carlos"}
                        />
                        {errors.nombre_razon_social && <p className="text-destructive text-xs font-medium">{errors.nombre_razon_social}</p>}
                    </div>

                    {/* Apellidos Condicionales (Se ocultan si es RUC) */}
                    {!esEmpresa && (
                        <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-200">
                            <div className="grid gap-2">
                                <Label htmlFor="apellido_paterno">Apellido Paterno *</Label>
                                <Input
                                    id="apellido_paterno"
                                    value={data.apellido_paterno}
                                    onChange={(e) => setData('apellido_paterno', e.target.value)}
                                    placeholder="Pérez"
                                />
                                {errors.apellido_paterno && <p className="text-destructive text-xs font-medium">{errors.apellido_paterno}</p>}
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="apellido_materno">Apellido Materno *</Label>
                                <Input
                                    id="apellido_materno"
                                    value={data.apellido_materno}
                                    onChange={(e) => setData('apellido_materno', e.target.value)}
                                    placeholder="Gómez"
                                />
                                {errors.apellido_materno && <p className="text-destructive text-xs font-medium">{errors.apellido_materno}</p>}
                            </div>
                        </div>
                    )}

                    {/* Contacto: Teléfono y Ciudad */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="telefono">Teléfono</Label>
                            <Input
                                id="telefono"
                                value={data.telefono}
                                onChange={(e) => setData('telefono', e.target.value)}
                                placeholder="987654321"
                            />
                            {errors.telefono && <p className="text-destructive text-xs font-medium">{errors.telefono}</p>}
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="ciudad">Ciudad</Label>
                            <Input
                                id="ciudad"
                                value={data.ciudad}
                                onChange={(e) => setData('ciudad', e.target.value)}
                                placeholder="Piura"
                            />
                            {errors.ciudad && <p className="text-destructive text-xs font-medium">{errors.ciudad}</p>}
                        </div>
                    </div>

                    {/* Correo Electrónico */}
                    <div className="grid gap-2">
                        <Label htmlFor="correo">Correo Electrónico</Label>
                        <Input
                            id="correo"
                            type="email"
                            value={data.correo}
                            onChange={(e) => setData('correo', e.target.value)}
                            placeholder="cliente@correo.com"
                        />
                        {errors.correo && <p className="text-destructive text-xs font-medium">{errors.correo}</p>}
                    </div>

                    {/* Dirección */}
                    <div className="grid gap-2">
                        <Label htmlFor="direccion">Dirección</Label>
                        <Input
                            id="direccion"
                            value={data.direccion}
                            onChange={(e) => setData('direccion', e.target.value)}
                            placeholder="Ej: Av. Grau 456"
                        />
                        {errors.direccion && <p className="text-destructive text-xs font-medium">{errors.direccion}</p>}
                    </div>



                    {/* Footer con Botones */}
                    <SheetFooter className="mt-6 flex-row justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={processing} className="bg-blue-600 text-white hover:bg-blue-700">
                            {processing ? 'Guardando...' : isEditing ? 'Actualizar' : 'Registrar Cliente'}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}