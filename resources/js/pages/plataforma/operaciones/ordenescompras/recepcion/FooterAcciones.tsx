import { Button } from '@/components/ui/button';
import { Save, Loader2, CheckCircle, AlertTriangle, XCircle, Package } from 'lucide-react';

interface FooterAccionesProps {
    stats: {
        recibidas: number;
        defectuosas: number;
        faltantes: number;
        unidadesRecibidas: number;
        unidadesPedidas: number;
    };
    isSubmitting: boolean;
    onSubmit: () => void;
}

export default function FooterAcciones({ stats, isSubmitting, onSubmit }: FooterAccionesProps) {
    const tieneProductosProcesados = stats.recibidas + stats.defectuosas > 0;

    return (
        <div className="sticky bottom-4 bg-background/95 backdrop-blur-sm border rounded-lg shadow-lg p-4 mt-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                {/* Resumen rápido */}
                <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                    <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-emerald-600" />
                        <div>
                            <p className="text-xs text-muted-foreground">Recibidas</p>
                            <p className="text-lg font-bold text-emerald-600">{stats.recibidas}</p>
                        </div>
                    </div>
                    <div className="w-px h-8 bg-border hidden sm:block" />
                    
                    <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        <div>
                            <p className="text-xs text-muted-foreground">Defectuosas</p>
                            <p className="text-lg font-bold text-amber-600">{stats.defectuosas}</p>
                        </div>
                    </div>
                    <div className="w-px h-8 bg-border hidden sm:block" />
                    
                    <div className="flex items-center gap-2">
                        <XCircle className="h-4 w-4 text-rose-600" />
                        <div>
                            <p className="text-xs text-muted-foreground">Faltantes</p>
                            <p className="text-lg font-bold text-rose-600">{stats.faltantes}</p>
                        </div>
                    </div>
                    <div className="w-px h-8 bg-border hidden sm:block" />
                    
                    <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-primary" />
                        <div>
                            <p className="text-xs text-muted-foreground">Unidades</p>
                            <p className="text-lg font-bold">{stats.unidadesRecibidas}/{stats.unidadesPedidas}</p>
                        </div>
                    </div>
                </div>

                {/* Botón confirmar */}
                <Button
                    onClick={onSubmit}
                    disabled={isSubmitting || !tieneProductosProcesados}
                    className="bg-primary hover:bg-primary/90 min-w-[180px]"
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Procesando...
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4 mr-2" />
                            Confirmar Recepción
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
}