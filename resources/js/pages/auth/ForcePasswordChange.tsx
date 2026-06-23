import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, useForm } from '@inertiajs/react';
import { ShieldAlert } from 'lucide-react';

export default function ForcePasswordChange() {
    const { data, setData, post, processing, errors } = useForm({
        password: '',
        password_confirmation: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('password.update-forced'));
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#09090b] p-4">
            <Head title="Cambio de Contraseña Obligatorio" />

            <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/50 text-white shadow-2xl">
                <CardHeader className="space-y-1">
                    <div className="mb-2 flex items-center gap-2 text-blue-400">
                        <ShieldAlert className="h-5 w-5" />
                        <span className="text-sm font-bold tracking-wider uppercase">Seguridad</span>
                    </div>
                    <CardTitle className="text-2xl font-bold">Actualiza tu clave</CardTitle>
                    <CardDescription className="text-zinc-400">
                        Tu administrador ha solicitado un cambio de contraseña obligatorio por seguridad.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="password">Nueva Contraseña</Label>
                            <Input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="border-zinc-800 bg-zinc-950 focus:ring-blue-600"
                                placeholder="Min. 8 caracteres, letras y números"
                            />
                            {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password_confirmation">Confirmar Contraseña</Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className="border-zinc-800 bg-zinc-950 focus:ring-blue-600"
                            />
                        </div>

                        <Button disabled={processing} className="w-full bg-blue-600 font-bold hover:bg-blue-700">
                            {processing ? 'Actualizando...' : 'Guardar Nueva Contraseña'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
