import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import { Loader2, Plus, Save, X } from 'lucide-react';
import { useEffect } from 'react';
import { Categorias } from './Columns';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    categoria: Categorias | null;
}

export const CategoriaDialog = ({ open, onOpenChange, categoria }: Props) => {
    const isEditing = !!categoria;
    const { data, setData, post, put, processing, reset, errors, clearErrors } = useForm({
        nombre: '',
        descripcion: '',
    });

    useEffect(() => {
        if (open) {
            if (categoria) {
                setData({
                    nombre: categoria.nombre,
                    descripcion: categoria.descripcion || '',
                });
            } else {
                reset();
            }
            clearErrors();
        }
    }, [categoria, open]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditing && categoria) {
            put(route('categorias.update', categoria.id), {
                onSuccess: () => onOpenChange(false),
            });
        } else {
            post(route('categorias.store'), {
                onSuccess: () => onOpenChange(false),
            });
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="overflow-hidden border-zinc-200 bg-white p-0 sm:max-w-md dark:border-zinc-800 dark:bg-zinc-950 [&>button]:hidden">
                {/* Header con el Estilo Original */}
                <div className="relative border-b border-zinc-100 p-6 dark:border-zinc-800">
                    <div className="absolute top-4 right-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onOpenChange(false)}
                            className="h-8 w-8 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                            <X size={18} />
                        </Button>
                    </div>

                    <div className="pr-8">
                        <DialogTitle className="bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-xl font-bold tracking-tight text-transparent uppercase">
                            {isEditing ? 'Editar Categoría' : 'Crear Nueva Categoría'}
                        </DialogTitle>
                        <DialogDescription className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                            Completa el formulario para {isEditing ? 'actualizar la' : 'crear una nueva'} categoría en el sistema
                        </DialogDescription>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-6 p-6">
                    {/* Campo Nombre */}
                    <div className="space-y-2">
                        <FieldLabel
                            htmlFor="category-name"
                            className="text-xs font-semibold tracking-wider text-zinc-700 uppercase after:ml-0.5 after:text-red-500 after:content-['*'] dark:text-zinc-300"
                        >
                            Nombre de la Categoría
                        </FieldLabel>
                        <Input
                            id="category-name"
                            value={data.nombre}
                            onChange={(e) => setData('nombre', e.target.value)}
                            placeholder="Ej: Repuestos, Electrónica..."
                            className={`h-11 border-zinc-200 bg-transparent focus:ring-blue-500 dark:border-zinc-800 ${errors.nombre ? 'border-red-500' : ''}`}
                        />
                        {errors.nombre && <FieldError className="mt-1 text-xs text-red-500">{errors.nombre}</FieldError>}
                    </div>

                    {/* Campo Descripción */}
                    <div className="space-y-2">
                        <FieldLabel className="text-xs font-semibold tracking-wider text-zinc-700 uppercase dark:text-zinc-300">
                            Descripción
                        </FieldLabel>
                        <Textarea
                            id="category-description"
                            value={data.descripcion}
                            onChange={(e) => setData('descripcion', e.target.value)}
                            placeholder="Describe brevemente la categoría..."
                            rows={4}
                            className="min-h-[120px] resize-none border-zinc-200 bg-transparent focus:ring-blue-500 dark:border-zinc-800"
                        />
                        <div className="flex items-center justify-between text-[10px] text-zinc-500">
                            <span>💡 Tip: Sé descriptivo con los productos</span>
                            <span className={data.descripcion.length > 200 ? 'text-red-500' : ''}>{data.descripcion.length}/200</span>
                        </div>
                    </div>

                    {/* Footer con Botón Gradiente */}
                    <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
                        <Button
                            type="submit"
                            disabled={processing || !data.nombre.trim()}
                            className="h-12 w-full gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-sm font-bold tracking-widest text-white uppercase shadow-lg transition-all hover:from-blue-700 hover:to-blue-800 disabled:opacity-50"
                        >
                            {processing ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : isEditing ? (
                                <>
                                    <Save size={18} /> Actualizar Categoría
                                </>
                            ) : (
                                <>
                                    <Plus size={18} className="stroke-[3]" /> Crear Categoría
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};
