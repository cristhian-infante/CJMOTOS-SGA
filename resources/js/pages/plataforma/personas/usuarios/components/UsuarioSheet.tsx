import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { usePermission } from '@/hooks/usePermission';
import { useForm, usePage } from '@inertiajs/react';
import { Loader2, UserCircle } from 'lucide-react'; // CORREGIDO AQUÍ
import { useEffect } from 'react';

interface UserSheetProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    usuario?: any;
    sucursales: { id: number; nombre: string }[];
    roles: { id: number; name: string }[];
}

export function UsuarioSheet({ open, setOpen, usuario, sucursales = [], roles = [] }: UserSheetProps) {
    const isEditing = !!usuario;
    const { hasPerm } = usePermission();
    const canUpdateRol = hasPerm('usuarios.assign-roles');
    const canViewAll = hasPerm('usuarios.create');
    const canChangePass = hasPerm('usuarios.update-password');
    // Obtenemos los datos del usuario logueado desde los props globales de Inertia
    const { auth } = usePage().props as any;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        tipo_documento: '',
        documento: '',
        nombres: '',
        apellidos: '',
        email_username: '',
        email: '',
        telefono: '',
        sexo: '',
        direccion: '',
        password: '',
        password_confirmation: '',
        sucursal_id: '',
        roles: [] as number[],
    });

    // Sincronización de datos al abrir/cerrar o cambiar de usuario
    useEffect(() => {
        if (!open) {
            clearErrors();
            reset();
        } else if (usuario) {
            // LÓGICA PARA EDICIÓN
            const username = usuario.email ? usuario.email.split('@')[0] : '';

            setData({
                tipo_documento: usuario.tipo_documento || '',
                documento: usuario.documento || '',
                nombres: usuario.nombres || '',
                apellidos: usuario.apellidos || '',
                email_username: username,
                email: usuario.email || '',
                telefono: usuario.telefono || '',
                sexo: usuario.sexo || '',
                direccion: usuario.direccion || '',
                password: '',
                password_confirmation: '',
                sucursal_id: usuario.sucursal_id?.toString() || '',
                roles: usuario.roles?.map((r: any) => r.id) || [],
            });
        } else {
            // LÓGICA PARA NUEVO USUARIO
            // Si el usuario NO tiene permiso maestro, forzamos su propia sucursal
            if (!canViewAll && auth?.user?.sucursal_id) {
                setData('sucursal_id', auth.user.sucursal_id.toString());
            }
        }
    }, [open, usuario]);

    const handleEmailChange = (val: string) => {
        const cleanValue = val.toLowerCase().trim().replace('@sigacf.com', '').replace(/\s+/g, '');
        setData('email_username', cleanValue);
    };

    const handleRoleChange = (roleId: number) => {
        const currentRoles = [...data.roles];
        const index = currentRoles.indexOf(roleId);
        if (index === -1) currentRoles.push(roleId);
        else currentRoles.splice(index, 1);
        setData('roles', currentRoles);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const finalPayload = {
            ...data,
            email: `${data.email_username}@sigacf.com`,
        };

        if (isEditing) {
            put(route('usuarios.update', usuario.id), {
                ...finalPayload,
                onSuccess: () => {
                    setOpen(false);
                    reset();
                },
                preserveScroll: true,
            });
        } else {
            post(route('usuarios.store'), {
                ...finalPayload,
                onSuccess: () => {
                    setOpen(false);
                    reset();
                },
                preserveScroll: true,
            });
        }
    };

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent className="overflow-y-auto border-zinc-800 bg-zinc-950 text-white sm:max-w-[550px]">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <SheetHeader>
                        <SheetTitle className="flex items-center gap-2 text-xl font-bold text-white">
                            <UserCircle size={24} className="text-primary" />
                            {isEditing ? 'Editar Perfil' : 'Nuevo Usuario'}
                        </SheetTitle>
                        <SheetDescription className="text-zinc-400 italic">Gestión centralizada de personal CJ-MOTOS.</SheetDescription>
                    </SheetHeader>

                    <div className="grid gap-6 py-2">
                        {/* DATOS PERSONALES */}
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="u_type_document" className="text-zinc-400">
                                        Tipo Documento
                                    </Label>
                                    <Select
                                        value={data.tipo_documento}
                                        onValueChange={(value) => {
                                            setData((prev) => ({
                                                ...prev,
                                                tipo_documento: value,
                                                documento: '', // Opcional: limpiar documento al cambiar tipo
                                            }));
                                        }}
                                    >
                                        <SelectTrigger id="u_type_document" className="focus:border-primary border-zinc-800 bg-zinc-900">
                                            <SelectValue placeholder="Seleccione" />
                                        </SelectTrigger>
                                        <SelectContent className="border-zinc-800 bg-zinc-900 text-white">
                                            <SelectItem value="DNI">DNI</SelectItem>
                                            <SelectItem value="Pasaporte">Pasaporte</SelectItem>
                                            <SelectItem value="Otro">Otro</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.tipo_documento && <p className="text-[11px] font-medium text-rose-500">{errors.tipo_documento}</p>}
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="u_documento" className="text-zinc-400">
                                        Documento
                                    </Label>
                                    <Input
                                        id="u_documento"
                                        className="focus:border-primary border-zinc-800 bg-zinc-900"
                                        value={data.documento}
                                        // Ajustamos el slice según el tipo
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            const limit = data.tipo_documento === 'DNI' ? 8 : 12;
                                            // Si es DNI solo números, si es Pasaporte permitimos letras (opcional)
                                            const filteredVal = data.tipo_documento === 'DNI' ? val.replace(/\D/g, '') : val.toUpperCase();

                                            setData('documento', filteredVal.slice(0, limit));
                                        }}
                                        placeholder={data.tipo_documento === 'DNI' ? '8 dígitos' : 'N° Documento'}
                                    />
                                    {errors.documento && <p className="text-[11px] font-medium text-rose-500">{errors.documento}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="u_name" className="text-zinc-400">
                                        Nombres
                                    </Label>
                                    <Input
                                        id="u_name"
                                        className="focus:border-primary border-zinc-800 bg-zinc-900"
                                        value={data.nombres}
                                        onChange={(e) => setData('nombres', e.target.value)}
                                    />
                                    {errors.nombres && <p className="text-[11px] font-medium text-rose-500">{errors.nombres}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="u_lastnames" className="text-zinc-400">
                                        Apellidos
                                    </Label>
                                    <Input
                                        id="u_lastnames"
                                        className="focus:border-primary border-zinc-800 bg-zinc-900"
                                        value={data.apellidos}
                                        onChange={(e) => setData('apellidos', e.target.value)}
                                    />
                                    {errors.apellidos && <p className="text-[11px] font-medium text-rose-500">{errors.apellidos}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="u_sexo" className="text-zinc-400">
                                        Sexo
                                    </Label>
                                    <select
                                        id="u_sexo"
                                        className="focus:ring-primary flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm focus:ring-1 focus:outline-none"
                                        value={data.sexo}
                                        onChange={(e) => setData('sexo', e.target.value)}
                                    >
                                        <option value="">Seleccionar...</option>
                                        <option value="M">Masculino</option>
                                        <option value="F">Femenino</option>
                                    </select>
                                    {errors.sexo && <p className="text-[11px] font-medium text-rose-500">{errors.sexo}</p>}
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="u_telefono" className="text-zinc-400">
                                        Teléfono
                                    </Label>
                                    <Input
                                        id="u_telefono"
                                        className="border-zinc-800 bg-zinc-900"
                                        value={data.telefono}
                                        onChange={(e) => setData('telefono', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="u_direccion" className="text-zinc-400">
                                    Dirección
                                </Label>
                                <Input
                                    id="u_direccion"
                                    placeholder="Dirección completa"
                                    className="border-zinc-800 bg-zinc-900 focus-visible:ring-0"
                                    value={data.direccion}
                                    onChange={(e) => setData('direccion', e.target.value)}
                                />
                                {errors.direccion && <p className="text-[11px] font-medium text-rose-500">{errors.direccion}</p>}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="u_email" className="text-zinc-400">
                                    Correo Institucional
                                </Label>
                                <div className="flex items-center">
                                    <Input
                                        id="u_email"
                                        placeholder="nombre.apellido"
                                        className="rounded-r-none border-r-0 border-zinc-800 bg-zinc-900 focus-visible:ring-0"
                                        value={data.email_username}
                                        onChange={(e) => handleEmailChange(e.target.value)}
                                    />
                                    <span className="inline-flex h-10 items-center rounded-r-md border border-l-0 border-zinc-800 bg-zinc-800 px-3 text-xs text-zinc-500">
                                        @sigacf.com
                                    </span>
                                </div>
                                {errors.email && <p className="text-[11px] font-medium text-rose-500">{errors.email}</p>}
                            </div>
                        </div>

                        {/* CONFIGURACIÓN DE ACCESO (SUCURSAL) */}
                        <div className="border-t border-zinc-800 pt-4">
                            <Label htmlFor="u_sucursal" className="mb-2 block font-medium text-zinc-400">
                                Sucursal Asignada
                            </Label>
                            <select
                                id="u_sucursal"
                                disabled={!canViewAll} // Bloqueado si no es Super Admin
                                className={`focus:ring-primary flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm focus:ring-1 focus:outline-none ${!canViewAll ? 'cursor-not-allowed bg-zinc-950 opacity-60' : ''
                                    }`}
                                value={data.sucursal_id}
                                onChange={(e) => setData('sucursal_id', e.target.value)}
                            >
                                <option value="" disabled>
                                    Seleccionar Sucursal...
                                </option>
                                {sucursales.map((s) => (
                                    <option key={s.id} value={s.id.toString()}>
                                        {s.nombre}
                                    </option>
                                ))}
                            </select>

                            {!canViewAll && (
                                <p className="mt-1 text-[10px] text-zinc-500 italic">
                                    * Tu rol solo permite registrar usuarios en tu sucursal actual.
                                </p>
                            )}
                            {errors.sucursal_id && <p className="mt-1 text-[11px] text-rose-500">{errors.sucursal_id}</p>}
                        </div>

                        {/* ROLES */}
                        {canUpdateRol && (
                            <div className="space-y-3 border-t border-zinc-800 pt-4">
                                <Label className="text-zinc-400">Asignar Roles</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    {roles.map((role) => (
                                        <button
                                            key={role.id}
                                            type="button"
                                            onClick={() => handleRoleChange(role.id)}
                                            className={`flex items-center gap-2 rounded-md border px-3 py-2 text-left text-xs transition-all ${data.roles.includes(role.id)
                                                    ? 'border-primary bg-primary/10 text-primary'
                                                    : 'border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800'
                                                }`}
                                        >
                                            <div className={`h-2 w-2 rounded-full ${data.roles.includes(role.id) ? 'bg-primary' : 'bg-zinc-700'}`} />
                                            <span className="capitalize">{role.name.replace('_', ' ')}</span>
                                        </button>
                                    ))}
                                </div>
                                {errors.roles && <p className="text-[11px] text-rose-500">{errors.roles}</p>}
                            </div>
                        )}

                        {/* SEGURIDAD */}
                        {(!isEditing || canChangePass) && (
                            <div className="space-y-4 border-t border-zinc-800 pt-4">
                                <Label className="block text-xs font-bold text-zinc-500 uppercase">Seguridad</Label>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="u_pass" className="text-xs text-zinc-400">
                                            {isEditing ? 'Nueva Contraseña' : 'Contraseña'}
                                        </Label>
                                        <Input
                                            id="u_pass"
                                            type="password"
                                            placeholder="••••••••"
                                            className="border-zinc-800 bg-zinc-900"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="u_pass_conf" className="text-xs text-zinc-400">
                                            Confirmar
                                        </Label>
                                        <Input
                                            id="u_pass_conf"
                                            type="password"
                                            placeholder="••••••••"
                                            className="border-zinc-800 bg-zinc-900"
                                            value={data.password_confirmation}
                                            onChange={(e) => setData('password_confirmation', e.target.value)}
                                        />
                                    </div>
                                </div>
                                {isEditing && <p className="text-[10px] text-zinc-500 italic">Dejar en blanco para mantener la contraseña actual.</p>}
                                {errors.password && <p className="text-[11px] text-rose-500">{errors.password}</p>}
                            </div>
                        )}
                    </div>

                    <SheetFooter className="sticky bottom-0 border-t border-zinc-800 bg-zinc-950 pt-4">
                        <Button
                            type="submit"
                            className="hover:bg-primary w-full bg-white font-bold text-black transition-all hover:text-white"
                            disabled={processing}
                        >
                            {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isEditing ? 'GUARDAR CAMBIOS' : 'REGISTRAR PERSONAL'}
                        </Button>
                    </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    );
}
