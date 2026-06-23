import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';
import type { Sucursal } from './columns.tsx';

interface SucursalSheetProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    sucursal?: Sucursal | null;
}

export function SucursalSheet({ open, setOpen, sucursal }: SucursalSheetProps) {
    const isEditing = !!sucursal;

    const { data, setData, post, put, errors, processing, reset, clearErrors } = useForm({

        ruc: '',
        nombre: '',
        direccion: '',
        telefono: '',
        email_contacto: '',
        ciudad: '',
        ubigeo: '',
        es_principal: false,
    });

    // Sincronizar datos del formulario
    useEffect(() => {
        if (open) {
            if (sucursal) {
                setData({
                    ruc: sucursal.ruc || '',
                    nombre: sucursal.nombre || '',
                    direccion: sucursal.direccion || '',
                    telefono: sucursal.telefono || '',
                    email_contacto: sucursal.email_contacto || '',
                    ciudad: sucursal.ciudad || '',
                    ubigeo: sucursal.ubigeo || '',
                    es_principal: sucursal.es_principal ?? false,
                });
            } else {
                reset();
                clearErrors();
            }
        }
    }, [sucursal, open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const options = {
            onSuccess: () => {
                setOpen(false);
            },
            onError: (err: any) => {
                console.error('Error:', err);
            },
            preserveState: true,
        };

        if (isEditing) {
            put(route('sucursales.update', { sucursal: sucursal!.id }), options);
        } else {
            post(route('sucursales.store'), options);
        }
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            {/* Agregamos overflow-y-auto para formularios largos */}
            <SheetContent className="overflow-y-auto sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>{isEditing ? 'Editar Sucursal' : 'Nueva Sucursal'}</SheetTitle>
                    <SheetDescription>
                        {isEditing ? 'Actualiza la información de la sucursal.' : 'Completa los datos para crear una nueva sucursal.'}
                    </SheetDescription>
                </SheetHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-6">
                    <div className="grid gap-2">
                        <Label htmlFor="ruc">RUC *</Label>
                        <Input
                            id="ruc"
                            value={data.ruc}
                            onChange={(e) => setData('ruc', e.target.value)}
                            placeholder="Ej: 20123456789"
                            maxLength={11}
                            minLength={11}
                            onInput={(e) => {
                                e.currentTarget.value = e.currentTarget.value.replace(/\D/g, '');
                            }}
                        />
                        {errors.ruc && <p className="text-destructive text-xs font-medium">{errors.ruc}</p>}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="nombre">Nombre *</Label>
                        <Input
                            id="nombre"
                            value={data.nombre}
                            onChange={(e) => setData('nombre', e.target.value)}
                            placeholder="Ej: Sucursal Principal"
                        />
                        {errors.nombre && <p className="text-destructive text-xs font-medium">{errors.nombre}</p>}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="direccion">Dirección *</Label>
                        <Input
                            id="direccion"
                            value={data.direccion}
                            onChange={(e) => setData('direccion', e.target.value)}
                            placeholder="Ej: Av. Principal 123"
                        />
                        {errors.direccion && <p className="text-destructive text-xs font-medium">{errors.direccion}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="telefono">Teléfono</Label>
                            <Input
                                id="telefono"
                                value={data.telefono}
                                onChange={(e) => setData('telefono', e.target.value)}
                                placeholder="987654321"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="ciudad">Ciudad *</Label>
                            <Input id="ciudad" value={data.ciudad} onChange={(e) => setData('ciudad', e.target.value)} placeholder="Lima" />
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="ubigeo">Ubigeo *</Label>
                        <Input
                            id="ubigeo"
                            value={data.ubigeo}
                            onChange={(e) => setData('ubigeo', e.target.value)}
                            placeholder="Ej: 150101"
                            maxLength={6}
                            minLength={6}
                            onInput={(e) => {
                                e.currentTarget.value = e.currentTarget.value.replace(/\D/g, '');
                            }}
                        />
                        {errors.ubigeo && <p className="text-destructive text-xs font-medium">{errors.ubigeo}</p>}
                        <p className="text-xs text-muted-foreground">
                            Código de ubicación geográfica (6 dígitos)
                        </p>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email_contacto">Correo Electrónico</Label>
                        <Input
                            id="email_contacto"
                            type="email"
                            value={data.email_contacto}
                            onChange={(e) => setData('email_contacto', e.target.value)}
                            placeholder="sucursal@empresa.com"
                        />
                        {errors.email_contacto && <p className="text-destructive text-xs font-medium">{errors.email_contacto}</p>}
                    </div>

                    <div className="flex flex-col gap-3 pt-2">
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="es_principal"
                                checked={data.es_principal}
                                onChange={(e) => setData('es_principal', e.target.checked)}
                                className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600"
                            />
                            <Label htmlFor="es_principal" className="text-sm font-normal">
                                Esta es la sucursal principal
                            </Label>
                        </div>


                    </div>

                    <SheetFooter className="mt-6 flex-row justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={processing} className="bg-blue-600 text-white hover:bg-blue-700">
                            {processing ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Sucursal'}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
