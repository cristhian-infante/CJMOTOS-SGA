import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useForm } from '@inertiajs/react';
import { Eye, EyeOff, Loader2, Lock, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export interface ResetPassDialogProps {
    userId: number;
    userName: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess?: () => void;
}

export function ResetPassDialog({ userId, userName, open, onOpenChange, onSuccess }: ResetPassDialogProps) {
    const [isManual, setIsManual] = useState(false);
    const [showPassword, setShowPassword] = useState(true);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        password: '',
        password_confirmation: '', // Para evitar el error de validación de Laravel
        force_change: true, // Nueva opción para forzar cambio
    });

    useEffect(() => {
        if (!open) {
            reset();
            clearErrors();
            setIsManual(false);
        }
    }, [open]);

    const generateRandomPassword = () => {
        const sets = [
            { chars: 'ABCDEFGHJKLMNPQRSTUVWXYZ', count: 3 }, // Mayúsculas
            { chars: 'abcdefghijkmnopqrstuvwxyz', count: 4 }, // Minúsculas
            { chars: '23456789', count: 3 }, // Números
            { chars: '!@#$%&*', count: 2 }, // Especiales
        ];

        let result = '';

        // Garantizamos que incluya al menos uno de cada grupo
        sets.forEach((set) => {
            for (let i = 0; i < set.count; i++) {
                result += set.chars.charAt(Math.floor(Math.random() * set.chars.length));
            }
        });

        // Mezclamos el resultado para que no siempre tenga el mismo orden
        result = result
            .split('')
            .sort(() => 0.5 - Math.random())
            .join('');

        setIsManual(false);
        setShowPassword(true);
        setData((prev) => ({
            ...prev,
            password: result,
            password_confirmation: result,
        }));
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post(`/personas/usuarios/${userId}/reset-password`, {
            preserveScroll: true,
            onSuccess: () => {
                onOpenChange(false);
                onSuccess?.();
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="border-zinc-800 bg-[#09090b] text-white shadow-2xl sm:max-w-md">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
                                <Lock className="h-5 w-5" />
                            </div>
                            Seguridad de Usuario
                        </DialogTitle>
                        <DialogDescription className="text-zinc-400">
                            Establecer nueva contraseña para <span className="font-medium text-blue-400">{userName}</span>
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col gap-4 py-6">
                        {/* Opción 1: Generación vs Manual */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <Label className="text-sm font-semibold text-zinc-300">Contraseña</Label>
                                <button
                                    type="button"
                                    onClick={generateRandomPassword}
                                    className="flex items-center gap-1.5 text-[11px] font-bold text-blue-400 uppercase transition-colors hover:text-blue-300"
                                >
                                    <Wand2 size={12} />
                                    Generar automática
                                </button>
                            </div>

                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(e) => {
                                        setIsManual(true);
                                        setData((prev) => ({
                                            ...prev,
                                            password: e.target.value,
                                            password_confirmation: e.target.value,
                                        }));
                                    }}
                                    placeholder="Escribe o genera una clave..."
                                    className="h-11 border-zinc-800 bg-zinc-950 pr-10 focus:border-blue-600 focus:ring-blue-600"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                                    tabIndex={-1}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.password && <p className="text-xs font-medium text-red-500">{errors.password}</p>}
                        </div>

                        <hr className="my-2 border-zinc-800" />

                        {/* Opción 2: Forzar cambio al iniciar sesión */}
                        <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/30 p-4">
                            <div className="space-y-1">
                                <Label className="text-sm font-medium text-zinc-200">Exigir cambio de contraseña</Label>
                                <p className="text-xs text-zinc-500">El usuario deberá crear una nueva clave al ingresar.</p>
                            </div>
                            <Switch
                                checked={data.force_change}
                                onCheckedChange={(checked) => setData('force_change', checked)}
                                className="data-[state=checked]:bg-blue-600"
                            />
                        </div>
                    </div>

                    <DialogFooter className="-mx-6 mt-2 -mb-6 flex gap-3 border-t border-zinc-800 bg-zinc-900/30 p-6">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="flex-1 text-zinc-400">
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing || !data.password}
                            className="flex-1 bg-blue-600 font-bold text-white transition-all hover:bg-blue-700 active:scale-95"
                        >
                            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Actualizar Acceso'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
