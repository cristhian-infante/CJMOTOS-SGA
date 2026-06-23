import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePermission } from '@/hooks/usePermission';
import { useForm, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';

export const CreateRoleModal = () => {
    const [open, setOpen] = useState(false);

    const { data, setData, post, processing, reset, errors } = useForm({ name: '' });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('roles-permisos.store'), {
            onSuccess: () => {
                setOpen(false);
                reset();
            },
        });
    };

    const { hasPerm } = usePermission();
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {hasPerm('roles-permisos.create') && (
                    <Button className="flex-1 h-9 text-[10px] font-black tracking-tighter uppercase bg-blue-600 hover:bg-blue-700">
                        <Plus size={14} className="mr-2" /> Nuevo Rol
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="text-sm font-black uppercase">Crear Nuevo Rol</DialogTitle>
                    <DialogDescription className="sr-only">Formulario para crear un nuevo rol en el sistema.</DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label htmlFor="role-name" className={`text-[10px] font-bold uppercase ${errors.name ? 'text-red-500' : ''}`}>
                            Nombre del Rol
                        </Label>

                        <Input
                            id="role-name"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Ej: Administrador de Almacén"
                            autoFocus
                            className={errors.name ? 'border-red-500 focus-visible:ring-red-500' : ''}
                        />

                        {errors.name && <p className="mt-1 text-[11px] font-medium text-red-500 italic">{errors.name}</p>}
                    </div>

                    <Button disabled={processing} className="w-full text-xs font-bold uppercase bg-blue-600 hover:bg-blue-700">
                        {processing ? 'Creando...' : 'Crear Rol'}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
};