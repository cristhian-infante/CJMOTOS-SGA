import { Loader2 } from "lucide-react";

interface Props {
    message?: string;
}

export function WmsLoading({ message = "Procesando operación..." }: Props) {
    return (
        <div className="rounded-xl md:rounded-2xl border bg-card py-12 md:py-20">
            <div className="flex flex-col items-center gap-3 md:gap-4">
                <Loader2 className="h-8 w-8 md:h-10 md:w-10 animate-spin text-primary" />

                <p className="text-sm md:text-base text-muted-foreground">
                    {message}
                </p>
            </div>
        </div>
    );
}