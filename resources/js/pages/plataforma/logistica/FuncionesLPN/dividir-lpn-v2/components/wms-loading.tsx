import { Loader2 } from "lucide-react";

interface Props {
    message?: string;
}

export function WmsLoading({
    message = "Procesando operación..."
}: Props) {
    return (
        <div className="rounded-2xl border bg-card py-20">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />

                <p className="text-muted-foreground">
                    {message}
                </p>
            </div>
        </div>
    );
}