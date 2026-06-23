import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import { Image as ImageIcon, Loader2, Plus, Save, Sparkles, Trash2, Upload, X, ZoomIn } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Marcas } from './Columns';
import { RUTE_PRODUCTS_PATHS } from '@/lib/paths';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    marcas: Marcas | null;
}

export const MarcasDialog = ({ open, onOpenChange, marcas }: Props) => {
    const isEditing = !!marcas;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isZoomed, setIsZoomed] = useState(false);

    const { data, setData, post, processing, reset, errors, clearErrors } = useForm({
        nombre: '',
        descripcion: '',
        logo: null as File | null,
        _method: isEditing ? 'put' : 'post',
    });

    useEffect(() => {
        if (open) {
            if (marcas) {
                setData({
                    nombre: marcas.nombre,
                    descripcion: marcas.descripcion || '',
                    logo: null,
                    _method: 'put',
                });
                const logoPath = marcas.logo;
                const subPath = RUTE_PRODUCTS_PATHS['Marcas'] || RUTE_PRODUCTS_PATHS['Default']
                const url = logoPath ? `/storage/${subPath}/${logoPath}` : '/storage/images/no-image.png';
                setImagePreview(url);
            } else {
                reset();
                setData('_method', 'post');
                setImagePreview(null);
            }
            clearErrors();
        }
    }, [marcas, open]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setData('logo', file);
        if (file) setImagePreview(URL.createObjectURL(file));
    };

    const handleRemoveImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setData('logo', null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const url = isEditing ? route('marcas.update', marcas.id) : route('marcas.store');
        post(url, { forceFormData: true, onSuccess: () => onOpenChange(false) });
    };

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="flex max-h-[92vh] w-[96vw] max-w-4xl flex-col overflow-hidden border-zinc-200 bg-white p-0 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950 [&>button]:hidden">
                    {/* Header */}
                    <div className="shrink-0 border-b border-zinc-100 bg-zinc-50/80 p-4 md:p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="rounded-xl bg-blue-600 p-2 text-white shadow-lg shadow-blue-500/30">
                                    {isEditing ? <Save size={20} /> : <Plus size={20} />}
                                </div>
                                <div>
                                    <DialogTitle className="text-base font-bold tracking-tight text-zinc-900 uppercase md:text-xl dark:text-zinc-100">
                                        {isEditing ? 'Editar Marca' : 'Nueva Marca'}
                                    </DialogTitle>
                                    <DialogDescription className="text-[10px] font-bold tracking-widest text-zinc-500 uppercase md:text-xs">
                                        Registro de Catálogo
                                    </DialogDescription>
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => onOpenChange(false)} className="h-9 w-9 rounded-full">
                                <X size={20} />
                            </Button>
                        </div>
                    </div>

                    {/* Formulario con Scroll */}
                    <form onSubmit={submit} className="flex-1 overflow-y-auto">
                        <div className="grid grid-cols-1 divide-y divide-zinc-100 md:grid-cols-2 md:divide-x md:divide-y-0 dark:divide-zinc-800">
                            {/* Logo Section */}
                            <div className="space-y-4 bg-zinc-50/20 p-5 md:p-10 dark:bg-zinc-900/5">
                                <FieldLabel className="px-1 text-[11px] font-black tracking-widest text-zinc-400 uppercase">
                                    Identidad Visual
                                </FieldLabel>
                                <div className="relative">
                                    {imagePreview ? (
                                        <div className="group relative aspect-video w-full overflow-hidden rounded-2xl border-2 border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                                            <img src={imagePreview} className="h-full w-full object-contain p-6" />
                                            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-zinc-900/60 opacity-0 backdrop-blur-sm transition-all group-hover:opacity-100">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="secondary"
                                                    className="h-8 rounded-full text-[10px] font-bold"
                                                    onClick={() => setIsZoomed(true)}
                                                >
                                                    <ZoomIn size={14} className="mr-1" /> ZOOM
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="secondary"
                                                    className="h-8 rounded-full text-[10px] font-bold"
                                                    onClick={() => fileInputRef.current?.click()}
                                                >
                                                    <Upload size={14} className="mr-1" /> CAMBIAR
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    className="h-8 w-8 rounded-full"
                                                    onClick={handleRemoveImage}
                                                >
                                                    <Trash2 size={14} />
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="group flex aspect-video cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-300 bg-white transition-all hover:border-blue-500 dark:bg-zinc-950"
                                        >
                                            <div className="mb-2 rounded-full bg-blue-50 p-4 transition-transform group-hover:scale-110 dark:bg-zinc-900">
                                                <ImageIcon size={32} className="text-blue-600" />
                                            </div>
                                            <p className="text-[10px] font-black tracking-tighter text-zinc-400 uppercase">Cargar Logotipo</p>
                                        </div>
                                    )}
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                                </div>
                            </div>

                            {/* Inputs */}
                            <div className="space-y-6 p-5 md:p-10">
                                <div className="space-y-2">
                                    <FieldLabel className="px-1 text-[11px] font-black tracking-widest text-zinc-400 uppercase">
                                        Nombre Comercial
                                    </FieldLabel>
                                    <Input
                                        value={data.nombre}
                                        onChange={(e) => setData('nombre', e.target.value)}
                                        placeholder="Ej: Yamaha Motor"
                                        className="h-12 rounded-xl border-zinc-200 bg-zinc-50/50 px-5 font-bold transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-zinc-800 dark:bg-zinc-900/50"
                                    />
                                    {errors.nombre && <FieldError className="text-[10px] font-bold text-red-500">{errors.nombre}</FieldError>}
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between px-1">
                                        <FieldLabel className="text-[11px] font-black tracking-widest text-zinc-400 uppercase">
                                            Descripción
                                        </FieldLabel>
                                        <span className="text-[10px] font-bold text-zinc-400">{data.descripcion.length}/200</span>
                                    </div>
                                    <Textarea
                                        value={data.descripcion}
                                        onChange={(e) => setData('descripcion', e.target.value)}
                                        placeholder="Breve reseña sobre la marca..."
                                        className="min-h-[100px] rounded-xl border-zinc-200 bg-zinc-50/50 p-5 leading-relaxed font-medium transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 md:min-h-[140px] dark:border-zinc-800 dark:bg-zinc-900/50"
                                        maxLength={200}
                                    />
                                </div>
                            </div>
                        </div>
                    </form>

                    {/* Footer Fijo */}
                    <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-zinc-100 bg-zinc-50/80 p-4 md:flex-row md:justify-end md:gap-4 md:p-6 md:px-8 dark:border-zinc-800 dark:bg-zinc-900/50">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="h-11 w-full rounded-xl border-zinc-200 px-8 text-[11px] font-black tracking-widest text-zinc-500 uppercase transition-all hover:bg-zinc-100 hover:text-zinc-900 active:scale-95 md:w-auto dark:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        >
                            CANCELAR
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing || !data.nombre.trim()}
                            onClick={submit}
                            className="h-11 w-full rounded-xl bg-blue-600 px-8 text-[11px] font-black tracking-widest text-white uppercase shadow-xl shadow-blue-500/30 transition-all hover:bg-blue-700 hover:shadow-blue-500/40 active:scale-[0.98] md:w-auto"
                        >
                            {processing ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <div className="flex items-center justify-center gap-2">
                                    {isEditing ? <Sparkles size={16} /> : <Plus size={16} />}
                                    <span>{isEditing ? 'Guardar Cambios' : 'Registrar Marca'}</span>
                                </div>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* VISTA PREVIA / ZOOM CORREGIDA (Sin iconos duplicados) */}
            <Dialog open={isZoomed} onOpenChange={setIsZoomed}>
                {/* Usamos [&>button]:hidden para matar el icono que viene por defecto en el componente */}
                <DialogContent className="max-w-[95vw] border-none bg-transparent p-0 shadow-none outline-none md:max-w-4xl [&>button]:hidden">
                    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/90 shadow-2xl backdrop-blur-2xl">
                        {/* Único botón de cerrar manual y estilizado */}
                        <Button
                            onClick={() => setIsZoomed(false)}
                            variant="ghost"
                            className="absolute top-5 right-5 z-50 h-12 w-12 rounded-full bg-white/5 text-white/70 transition-all hover:bg-white/10 hover:text-white"
                        >
                            <X size={24} />
                        </Button>

                        {/* Contenedor de Imagen */}
                        <div className="relative flex h-full w-full items-center justify-center p-4 md:p-8">
                            <img
                                src={imagePreview || ''}
                                className="max-h-full max-w-full object-contain drop-shadow-[0_0_30px_rgba(0,0,0,0.5)]"
                                alt="Zoom"
                            />
                        </div>

                        {/* Resplandor de fondo sutil */}
                        <div className="pointer-events-none absolute -right-24 -bottom-24 h-48 w-48 rounded-full bg-blue-500/10 blur-[80px]" />
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};
