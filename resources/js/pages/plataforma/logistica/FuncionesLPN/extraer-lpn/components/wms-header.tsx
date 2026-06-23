import { PackageOpen } from "lucide-react";

interface Props {
    sucursal?: string;
    usuario?: string;
}

export function WmsHeader({ sucursal, usuario }: Props) {
    return (
        <div className="mb-4 md:mb-8">
            <div className="rounded-xl md:rounded-2xl border bg-card p-4 md:p-6">
                <div className="flex items-center gap-3 md:gap-4">
                    <div className="h-10 w-10 md:h-14 md:w-14 rounded-lg md:rounded-xl bg-primary/10 flex items-center justify-center">
                        <PackageOpen className="h-5 w-5 md:h-7 md:w-7 text-primary" />
                    </div>

                    <div>
                        <h1 className="text-xl md:text-3xl font-bold">
                            Extraer de LPN
                        </h1>

                        <p className="text-xs md:text-sm text-muted-foreground mt-0.5 md:mt-1">
                            Extrae productos de un LPN/CTN - El LPN origen pierde los productos extraídos
                        </p>
                    </div>
                </div>

                <div className="mt-4 md:mt-6 flex flex-wrap gap-2 md:gap-3">
                    <div className="rounded-lg bg-muted px-2 py-1 md:px-3 md:py-2 text-xs md:text-sm">
                        Sucursal: {sucursal ?? "No definida"}
                    </div>
                    
                    {usuario && (
                        <div className="rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-1 md:px-3 md:py-2 text-xs md:text-sm">
                            Usuario: {usuario}
                        </div>
                    )}

                    <div className="rounded-lg bg-primary/10 text-primary px-2 py-1 md:px-3 md:py-2 text-xs md:text-sm">
                        Operación WMS
                    </div>
                </div>
            </div>
        </div>
    );
}