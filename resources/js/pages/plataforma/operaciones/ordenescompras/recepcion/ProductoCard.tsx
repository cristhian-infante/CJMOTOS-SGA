import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Package } from 'lucide-react';
import { useState } from 'react';

interface ProductoState {
    id: number;
    producto: { id: number; codigo_sku: string; nombre: string };
    cantidad_pedida: number;
    cantidad_recibida: number;
    estado: 'recibido' | 'defectuoso' | 'faltante';
    observacion: string;
}

interface ProductoCardProps {
    producto: ProductoState;
    onUpdateEstado: (id: number, estado: ProductoState['estado']) => void;
    onUpdateCantidad: (id: number, cantidad: number) => void;
    onUpdateObservacion: (id: number, observacion: string) => void;
}

export default function ProductoCard({ producto, onUpdateEstado, onUpdateCantidad, onUpdateObservacion }: ProductoCardProps) {
    const [error, setError] = useState('');
    const maxCantidad = producto.cantidad_pedida;

    const getBorderColor = () => {
        switch (producto.estado) {
            case 'recibido': return 'border-l-emerald-500';
            case 'defectuoso': return 'border-l-amber-500';
            case 'faltante': return 'border-l-rose-500';
            default: return 'border-l-primary';
        }
    };

    // 🔥 Validación corregida para cantidad
    const handleCantidadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = parseInt(e.target.value);
        
        // Si está vacío o no es número
        if (isNaN(val)) {
            onUpdateCantidad(producto.id, 0);
            setError('');
            return;
        }
        
        // Limitar al máximo
        if (val > maxCantidad) {
            val = maxCantidad;
            setError(`Máximo: ${maxCantidad} unidades`);
            setTimeout(() => setError(''), 2000);
        }
        
        // Limitar al mínimo
        if (val < 0) {
            val = 0;
            setError('La cantidad no puede ser negativa');
            setTimeout(() => setError(''), 2000);
        } else {
            setError('');
        }
        
        onUpdateCantidad(producto.id, val);
    };

    return (
        <Card className={`border-l-4 ${getBorderColor()} shadow-sm hover:shadow-md transition-all`}>
            <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Info Producto */}
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-primary" />
                            <h4 className="font-medium">{producto.producto.nombre}</h4>
                        </div>
                        <Badge variant="outline" className="font-mono text-xs">
                            {producto.producto.codigo_sku}
                        </Badge>
                        <p className="text-sm text-muted-foreground mt-2">
                            Pedido: <span className="font-medium">{producto.cantidad_pedida}</span> unidades
                        </p>
                    </div>

                    {/* Cantidad Recibida */}
                    <div>
                        <label className="text-sm font-medium">Cantidad Recibida</label>
                        <Input
                            type="number"
                            min={0}
                            max={maxCantidad}
                            value={producto.cantidad_recibida}
                            onChange={handleCantidadChange}
                            className={`mt-1 ${error ? 'border-red-500' : ''}`}
                        />
                        {error ? (
                            <p className="text-xs text-red-500 mt-1">{error}</p>
                        ) : (
                            <p className="text-xs text-muted-foreground mt-1">
                                Máximo: {maxCantidad}
                            </p>
                        )}
                    </div>

                    {/* Estado */}
                    <div>
                        <label className="text-sm font-medium">Estado de Recepción</label>
                        <RadioGroup
                            value={producto.estado}
                            onValueChange={(v) => onUpdateEstado(producto.id, v as any)}
                            className="mt-1 space-y-1"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="recibido" id={`recibido-${producto.id}`} />
                                <Label htmlFor={`recibido-${producto.id}`} className="text-emerald-600 cursor-pointer text-sm">
                                    ✓ Recibido completo
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="defectuoso" id={`defectuoso-${producto.id}`} />
                                <Label htmlFor={`defectuoso-${producto.id}`} className="text-amber-600 cursor-pointer text-sm">
                                    ⚠ Parcial / Defectuoso
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="faltante" id={`faltante-${producto.id}`} />
                                <Label htmlFor={`faltante-${producto.id}`} className="text-rose-600 cursor-pointer text-sm">
                                    ✗ No recibido
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>

                    {/* Observación */}
                    <div>
                        <label className="text-sm font-medium">Observaciones</label>
                        <Textarea
                            value={producto.observacion}
                            onChange={(e) => onUpdateObservacion(producto.id, e.target.value)}
                            placeholder={producto.estado === 'recibido' ? "Opcional" : "Describa el motivo..."}
                            className="mt-1 text-sm resize-none"
                            rows={2}
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}