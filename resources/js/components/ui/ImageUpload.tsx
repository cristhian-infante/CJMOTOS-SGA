import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ImagePlus, X, Search, Replace, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Nota: Para el "Zoom" he añadido un overlay simple. 
// Si usas un componente de Dialog (como Radix UI/Shadcn), deberías integrarlo aquí.

interface ImageUploadProps {
    value: string | null | File;
    previewUrl?: string | null;
    onChange: (value: string | null | File) => void;
    disabled?: boolean;
    accept?: string;
    maxSize?: number;
}

export function ImageUpload({
    value,
    previewUrl,
    onChange,
    disabled = false,
    accept = "image/jpeg,image/png,image/webp,image/jpg",
    maxSize = 5
}: ImageUploadProps) {
    const [preview, setPreview] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [isZoomed, setIsZoomed] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (value instanceof File) {
            const objectUrl = URL.createObjectURL(value);
            setPreview(objectUrl);
            return () => URL.revokeObjectURL(objectUrl);
        } else if (previewUrl) {
            setPreview(previewUrl);
        } else {
            setPreview('');
        }
    }, [value, previewUrl]);

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!accept.includes(file.type)) {
            setError(`Formato no válido.`);
            return;
        }

        if (file.size > maxSize * 1024 * 1024) {
            setError(`Máximo ${maxSize}MB`);
            return;
        }

        setError('');
        onChange(file);
    };

    return (
        <div className="space-y-4">
            <input
                ref={fileInputRef}
                type="file"
                accept={accept}
                className="hidden"
                onChange={handleImageChange}
                disabled={disabled}
            />

            {preview ? (
                <div className="relative inline-block">
                    <div className="group relative overflow-hidden rounded-md border">
                        <img
                            src={preview}
                            alt="Vista previa"
                            className="h-40 w-40 object-cover"
                            onError={(e) => { e.currentTarget.src = '/images/no-image.png'; }}
                        />
                        {/* Overlay con controles */}
                        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                            <Button type="button" variant="secondary" size="sm" onClick={() => setIsZoomed(true)}>
                                <Search className="h-4 w-4" />
                            </Button>
                            <Button type="button" variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
                                <Replace className="h-4 w-4" />
                            </Button>
                            <Button type="button" variant="destructive" size="sm" onClick={() => onChange(null)} disabled={disabled}>
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            ) : (
                <div
                    className={`flex flex-col items-center justify-center rounded-md border-2 border-dashed p-6 ${disabled ? 'opacity-50' : 'cursor-pointer hover:border-primary'}`}
                    onClick={() => !disabled && fileInputRef.current?.click()}
                >
                    <ImagePlus className="mb-2 h-10 w-10 text-muted-foreground" />
                    <p className="text-sm">Subir imagen</p>
                </div>
            )}

            {/* Modal de Zoom */}
            {isZoomed && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setIsZoomed(false)}>
                    <img src={preview} alt="Zoom" className="max-h-[90vh] max-w-[90vw] rounded-lg shadow-2xl" />
                    <Button variant="ghost" className="absolute top-4 right-4 text-white" onClick={() => setIsZoomed(false)}>
                        <X className="h-8 w-8" />
                    </Button>
                </div>
            )}

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}
        </div>
    );
}