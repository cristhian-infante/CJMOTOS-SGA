// components/ui/product-image.tsx
import { useState } from "react";
import { RUTE_PRODUCTS_PATHS } from "@/lib/paths";
import { cn } from "@/lib/utils";
import { ImageOff } from "lucide-react";

interface ProductImageProps {
    producto: any;
    className?: string;
    size?: "sm" | "md" | "lg" | "xl";
    withFallback?: boolean;
}

const sizeClasses = {
    sm: "h-10 w-10",
    md: "h-12 w-12",
    lg: "h-24 w-24",
    xl: "h-36 w-36",
};

export function ProductImage({
    producto,
    className,
    size = "md",
    withFallback = true
}: ProductImageProps) {
    const [imgError, setImgError] = useState(false);

    const categoriaText = producto.categoria?.nombre || "";
    const subPath = RUTE_PRODUCTS_PATHS[categoriaText] || RUTE_PRODUCTS_PATHS.Default;

    const imageUrl = producto.imagen_principal
        ? `/storage/${subPath}/${producto.imagen_principal}`
        : "/storage/images/no-image.png";

    const finalImageUrl = imgError ? "/storage/images/no-image.png" : imageUrl;

    return (
        <div className={cn("relative overflow-hidden rounded-lg border bg-muted", sizeClasses[size], className)}>
            <img
                src={finalImageUrl}
                alt={producto.nombre}
                className="h-full w-full object-contain p-2"
                onError={() => setImgError(true)}
                loading="lazy"
            />
            {withFallback && imgError && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted/50">
                    <ImageOff className="h-1/3 w-1/3 text-muted-foreground" />
                </div>
            )}
        </div>
    );
}