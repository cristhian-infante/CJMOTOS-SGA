// components/ImportUnidades/ImportUnidades.tsx
import { useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { toast } from 'sonner';
import { Save, X, Package, Upload, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import ProgressBar from './components/ProgressBar';
import ManualImportForm from './components/ManualImportForm';
import ExcelImportSection from './components/ExcelImportSection';
import UnidadesList from './components/UnidadesList';
import { useUnidadesImport } from './hooks/useUnidadesImport';
import { ImportUnidadesProps } from './types';

export default function ImportUnidades({ compraId, compraNumero, vehiculos }: ImportUnidadesProps) {
    const [activeTab, setActiveTab] = useState<'manual' | 'excel'>('manual');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [importProgress, setImportProgress] = useState(0);
    const [isImporting, setIsImporting] = useState(false);

    const {
        productosData,
        totalPedido,
        totalRegistrado,
        progreso,
        isComplete,
        agregarUnidad,
        actualizarUnidad,
        eliminarUnidad,
        importarDesdeExcel,
        obtenerUnidadesParaGuardar,
    } = useUnidadesImport(vehiculos);

    const handleGuardar = () => {
        if (totalRegistrado === 0) {
            toast.error('No hay unidades para importar');
            return;
        }
        setShowConfirm(true);
    };

    const handleConfirmar = () => {
        setShowConfirm(false);
        setIsSubmitting(true);
        setIsImporting(true);
        
        const interval = setInterval(() => {
            setImportProgress(prev => {
                if (prev >= 90) {
                    clearInterval(interval);
                    return 90;
                }
                return prev + 10;
            });
        }, 200);

        const unidadesEnviar = obtenerUnidadesParaGuardar();

        router.post(route('ordenes-compras.storeUnidades', { numero_orden: compraNumero }), {
            unidades: unidadesEnviar
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setImportProgress(100);
                setIsSubmitting(false);
                setIsImporting(false);                
            },
            onError: (errors) => {
                setImportProgress(100);
                setIsSubmitting(false);
                setIsImporting(false);
                console.error('Errores de validación:', errors);
                toast.error('Error al guardar las unidades');
            }
        });
    };

    const handleCancelar = () => {
        router.visit(route('ordenes-compras.index'));
    };

    if (!vehiculos || vehiculos.length === 0) {
        return (
            <Card className="p-8 text-center">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No hay productos para importar</h3>
                <p className="text-muted-foreground mb-4">Esta orden no contiene productos que requieran unidades físicas.</p>
                <Button onClick={handleCancelar}>Volver</Button>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            {/* Modal de confirmación */}
            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-card rounded-lg shadow-xl w-full max-w-md mx-4">
                        <div className="p-5 border-b">
                            <h3 className="text-lg font-medium">Confirmar Importación</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <p>Se importarán <strong className="text-primary">{totalRegistrado}</strong> de <strong>{totalPedido}</strong> unidades.</p>
                            <div className="bg-amber-50 dark:bg-amber-950/20 p-3 rounded-lg text-sm">
                                <p className="font-medium text-amber-800 dark:text-amber-400">⚠️ Importante:</p>
                                <p className="text-xs text-amber-700 dark:text-amber-500">Esta acción no se puede deshacer. Verifique que los datos sean correctos.</p>
                            </div>
                        </div>
                        <div className="bg-muted/50 p-4 flex justify-end gap-3 rounded-b-lg">
                            <Button variant="outline" onClick={() => setShowConfirm(false)}>Cancelar</Button>
                            <Button onClick={handleConfirmar}>Confirmar Importación</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de progreso */}
            {isImporting && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-card rounded-lg shadow-xl w-full max-w-md mx-4 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />
                            <h3 className="text-lg font-medium">Importando...</h3>
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                                <span>Progreso</span>
                                <span className="font-medium">{importProgress}%</span>
                            </div>
                            <div className="h-2 bg-secondary rounded-full overflow-hidden">
                                <div className="h-full bg-primary transition-all" style={{ width: `${importProgress}%` }} />
                            </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-4 text-center">
                            Procesando {totalRegistrado} unidades...
                        </p>
                    </div>
                </div>
            )}

            <ProgressBar totalPedido={totalPedido} totalRegistrado={totalRegistrado} progreso={progreso} isComplete={isComplete} />

            {/* Tabs */}
            <div className="border-b">
                <nav className="flex gap-6">
                    <button
                        onClick={() => setActiveTab('manual')}
                        className={`pb-2 text-sm font-medium transition-colors border-b-2 ${
                            activeTab === 'manual'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <Upload className="h-4 w-4 inline mr-2" />
                        Registro Manual
                    </button>
                    <button
                        onClick={() => setActiveTab('excel')}
                        className={`pb-2 text-sm font-medium transition-colors border-b-2 ${
                            activeTab === 'excel'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        <FileSpreadsheet className="h-4 w-4 inline mr-2" />
                        Importar Excel
                    </button>
                </nav>
            </div>

            {activeTab === 'manual' && (
                <ManualImportForm productos={vehiculos} onAgregar={agregarUnidad} />
            )}

            {activeTab === 'excel' && (
                <ExcelImportSection
                    compraNumero={compraNumero}
                    productos={vehiculos}
                    onImport={importarDesdeExcel}
                />
            )}

            {productosData.map(producto => (
                <UnidadesList
                    key={producto.producto_id}
                    producto={producto}
                    onEliminar={eliminarUnidad}
                    onEditar={actualizarUnidad}
                />
            ))}

            {/* Footer */}
            <div className="sticky bottom-0 mt-6 bg-card border rounded-lg shadow-lg p-4">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-6">
                        <div>
                            <p className="text-xs text-muted-foreground">Registradas</p>
                            <p className="text-xl font-semibold">{totalRegistrado}</p>
                        </div>
                        <div className="w-px h-8 bg-border" />
                        <div>
                            <p className="text-xs text-muted-foreground">Total pedido</p>
                            <p className="text-xl font-semibold">{totalPedido}</p>
                        </div>
                        {!isComplete && (
                            <>
                                <div className="w-px h-8 bg-border" />
                                <div className="text-sm text-amber-600">Faltan {totalPedido - totalRegistrado} unidades</div>
                            </>
                        )}
                        {isComplete && <div className="text-sm text-green-600">✓ Completado</div>}
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={handleCancelar}>
                            <X className="h-4 w-4 mr-2" /> Cancelar
                        </Button>
                        <Button onClick={handleGuardar} disabled={isSubmitting || !isComplete}>
                            <Save className="h-4 w-4 mr-2" /> Guardar Importación
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}