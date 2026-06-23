// resources/js/pages/settings/profile.tsx

import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useEffect, useState } from 'react';
import { toast } from 'sonner';

import DeleteUser from '@/components/delete-user';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    User,
    Mail,
    Phone,
    MapPin,
    FileText,
    Save,
    Edit2,
    Camera,
    CheckCircle,
    XCircle,
    X
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';

const breadcrumbs = [
    {
        title: 'Configuración de perfil',
        href: '/settings/profile',
    },
];

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth, flash } = usePage<SharedData>().props;
    const user = auth.user;
    const [isEditing, setIsEditing] = useState(false);

    const { data, setData, patch, errors, processing } = useForm({
        nombres: user?.nombres || '',
        apellidos: user?.apellidos || '',
        username: user?.username || '',
        email: user?.email || '',
        tipo_documento: user?.tipo_documento || 'DNI',
        documento: user?.documento || '',
        telefono: user?.telefono || '',
        direccion: user?.direccion || '',
        sexo: user?.sexo || '',
    });

    useEffect(() => {
        if (flash?.success) {
            toast.success(flash.success);
            setIsEditing(false);
        }
        if (flash?.error) toast.error(flash.error);
        if (flash?.warning) toast.warning(flash.warning);
        if (flash?.info) toast.info(flash.info);
    }, [flash]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'), {
            preserveScroll: true,
            preserveState: true,
            onStart: () => {
                toast.loading('Guardando cambios...', { id: 'profile-update' });
            },
            onSuccess: () => {
                toast.dismiss('profile-update');
                toast.success('Perfil actualizado correctamente');
            },
            onError: (errors) => {
                toast.dismiss('profile-update');
                const firstError = Object.values(errors)[0];
                toast.error(firstError || 'Error al actualizar el perfil');
            },
        });
    };

    const getInitials = () => {
        const first = user?.nombres?.charAt(0) || '';
        const last = user?.apellidos?.charAt(0) || '';
        return (first + last).toUpperCase();
    };

    const isEmailVerified = user?.email_verified_at !== null;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Configuración de perfil" />

            <SettingsLayout>
                <div className="space-y-6">
                    {/* Header con tarjeta de perfil */}
                    <Card className="overflow-hidden border-0 shadow-lg">
                        <div className="relative h-32 bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800">
                            <div className="absolute -bottom-12 left-6">
                                <div className="relative group">
                                    <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
                                        <AvatarImage src={user?.avatar} />
                                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white text-2xl font-bold">
                                            {getInitials()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <button className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Camera className="h-5 w-5 text-white" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        <CardHeader className="mt-12 pb-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <CardTitle className="text-2xl font-bold">
                                        {user?.nombres} {user?.apellidos}
                                    </CardTitle>
                                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                                        <span className="text-sm text-muted-foreground">@{user?.username}</span>
                                        <Badge variant="default" className="bg-green-500 hover:bg-green-500">
                                            Activo
                                        </Badge>
                                        {isEmailVerified ? (
                                            <Badge variant="outline" className="text-green-600 border-green-600">
                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                Verificado
                                            </Badge>
                                        ) : (
                                            <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                                                <XCircle className="h-3 w-3 mr-1" />
                                                No verificado
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                                <Button 
                                    variant={isEditing ? "destructive" : "outline"} 
                                    size="sm" 
                                    onClick={() => setIsEditing(!isEditing)}
                                    className="gap-2"
                                >
                                    {isEditing ? (
                                        <>
                                            <X className="h-4 w-4" />
                                            Cancelar edición
                                        </>
                                    ) : (
                                        <>
                                            <Edit2 className="h-4 w-4" />
                                            Editar perfil
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardHeader>
                    </Card>

                    {/* Grid de información rápida - Siempre visible */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Card>
                            <CardHeader className="pb-3">
                                <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                    <CardTitle className="text-sm font-medium">Contacto</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Email</p>
                                    <p className="text-sm mt-1">{user?.email}</p>
                                </div>
                                <Separator className="my-2" />
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Teléfono</p>
                                    <p className="text-sm mt-1">{user?.telefono || 'No especificado'}</p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                    <CardTitle className="text-sm font-medium">Documentación</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Tipo de documento</p>
                                    <p className="text-sm mt-1">{user?.tipo_documento}</p>
                                </div>
                                <Separator className="my-2" />
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Número de documento</p>
                                    <p className="text-sm mt-1">{user?.documento}</p>
                                </div>
                                <Separator className="my-2" />
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Sexo</p>
                                    <p className="text-sm mt-1">
                                        {user?.sexo === 'M' ? 'Masculino' : user?.sexo === 'F' ? 'Femenino' : 'No especificado'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="pb-3">
                                <div className="flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-muted-foreground" />
                                    <CardTitle className="text-sm font-medium">Ubicación</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground uppercase">Dirección</p>
                                    <p className="text-sm mt-1">{user?.direccion || 'No especificada'}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Formulario de edición - Solo visible cuando isEditing es true */}
                    {isEditing && (
                        <Card className="animate-in fade-in-50 slide-in-from-top-5 duration-300">
                            <form onSubmit={submit}>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle>Información personal</CardTitle>
                                            <CardDescription>
                                                Actualiza tu información personal y datos de contacto
                                            </CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Nombres y Apellidos */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="nombres">Nombres</Label>
                                            <Input
                                                id="nombres"
                                                value={data.nombres}
                                                onChange={(e) => setData('nombres', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.nombres} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="apellidos">Apellidos</Label>
                                            <Input
                                                id="apellidos"
                                                value={data.apellidos}
                                                onChange={(e) => setData('apellidos', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.apellidos} />
                                        </div>
                                    </div>

                                    {/* Username y Email */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="username">Nombre de usuario</Label>
                                            <Input
                                                id="username"
                                                value={data.username}
                                                onChange={(e) => setData('username', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.username} />
                                            <p className="text-xs text-muted-foreground">
                                                Username único para iniciar sesión
                                            </p>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Correo electrónico</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.email} />
                                            {mustVerifyEmail && !isEmailVerified && (
                                                <p className="text-xs text-yellow-600 dark:text-yellow-500">
                                                    Tu correo electrónico no está verificado.{' '}
                                                    <button type="button" className="text-blue-600 hover:underline">
                                                        Reenviar verificación
                                                    </button>
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Documentos */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="tipo_documento">Tipo de documento</Label>
                                            <select
                                                id="tipo_documento"
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                value={data.tipo_documento}
                                                onChange={(e) => setData('tipo_documento', e.target.value as any)}
                                                required
                                            >
                                                <option value="DNI">DNI</option>
                                                <option value="Pasaporte">Pasaporte</option>
                                                <option value="Otro">Otro</option>
                                            </select>
                                            <InputError message={errors.tipo_documento} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="documento">Número de documento</Label>
                                            <Input
                                                id="documento"
                                                value={data.documento}
                                                onChange={(e) => setData('documento', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.documento} />
                                        </div>
                                    </div>

                                    {/* Contacto */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="telefono">Teléfono</Label>
                                            <Input
                                                id="telefono"
                                                value={data.telefono}
                                                onChange={(e) => setData('telefono', e.target.value)}
                                                placeholder="+51 958002505"
                                            />
                                            <InputError message={errors.telefono} />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="sexo">Sexo</Label>
                                            <select
                                                id="sexo"
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                value={data.sexo}
                                                onChange={(e) => setData('sexo', e.target.value as any)}
                                            >
                                                <option value="">Seleccionar</option>
                                                <option value="M">Masculino</option>
                                                <option value="F">Femenino</option>
                                                <option value="O">Otro</option>
                                            </select>
                                            <InputError message={errors.sexo} />
                                        </div>
                                    </div>

                                    {/* Dirección */}
                                    <div className="space-y-2">
                                        <Label htmlFor="direccion">Dirección</Label>
                                        <Input
                                            id="direccion"
                                            value={data.direccion}
                                            onChange={(e) => setData('direccion', e.target.value)}
                                            placeholder="Ej: Av. Principal 123, Ciudad"
                                        />
                                        <InputError message={errors.direccion} />
                                    </div>
                                </CardContent>
                                <CardFooter className="border-t pt-6 flex justify-end gap-3">
                                    <Button variant="outline" type="button" onClick={() => setIsEditing(false)}>
                                        Cancelar
                                    </Button>
                                    <Button type="submit" disabled={processing} className="gap-2">
                                        <Save className="h-4 w-4" />
                                        {processing ? 'Guardando...' : 'Guardar cambios'}
                                    </Button>
                                </CardFooter>
                            </form>
                        </Card>
                    )}

                    {/* Eliminar cuenta - Siempre visible */}
                    <div className="pt-4">
                        <DeleteUser />
                    </div>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}