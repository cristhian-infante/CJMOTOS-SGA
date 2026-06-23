// resources/js/Pages/plataforma/operaciones/recepcion/VehiculoCard.tsx

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Car, Hash, Paintbrush, Settings } from 'lucide-react';

interface VehiculoState {
    id: number;
    producto_id: number;
    producto_nombre: string;
    producto_sku: string;
    nro_serie_chasis: string;
    nro_motor: string;
    color_nombre: string;
    estado: 'recibido' | 'defectuoso' | 'faltante';
    observacion: string;
}

interface VehiculoCardProps {
    vehiculo: VehiculoState;
    onUpdateEstado: (id: number, estado: VehiculoState['estado']) => void;
    onUpdateObservacion: (id: number, observacion: string) => void;
}

export default function VehiculoCard({ vehiculo, onUpdateEstado, onUpdateObservacion }: VehiculoCardProps) {
    const getBorderColor = () => {
        switch (vehiculo.estado) {
            case 'recibido': return 'border-l-emerald-500';
            case 'defectuoso': return 'border-l-amber-500';
            case 'faltante': return 'border-l-rose-500';
            default: return 'border-l-primary';
        }
    };

    return (
        <Card className={`border-l-4 ${getBorderColor()} shadow-sm hover:shadow-md transition-all`}>
            <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Info Vehículo */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Car className="h-4 w-4 text-primary" />
                            <h4 className="font-medium">{vehiculo.producto_nombre}</h4>
                        </div>
                        <Badge variant="outline" className="font-mono text-xs">
                            {vehiculo.producto_sku}
                        </Badge>
                        <div className="space-y-1 mt-2">
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Hash className="h-3 w-3" />
                                <span>Chasis: {vehiculo.nro_serie_chasis}</span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Settings className="h-3 w-3" />
                                <span>Motor: {vehiculo.nro_motor}</span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Paintbrush className="h-3 w-3" />
                                <span>Color: {vehiculo.color_nombre}</span>
                            </div>
                        </div>
                    </div>

                    {/* Estado de Recepción */}
                    <div>
                        <label className="text-sm font-medium">Estado de Recepción</label>
                        <RadioGroup
                            value={vehiculo.estado}
                            onValueChange={(v) => onUpdateEstado(vehiculo.id, v as any)}
                            className="mt-1 space-y-1"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="recibido" id={`recibido-${vehiculo.id}`} />
                                <Label htmlFor={`recibido-${vehiculo.id}`} className="text-emerald-600 cursor-pointer text-sm">
                                    ✓ Recibido - Buen estado
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="defectuoso" id={`defectuoso-${vehiculo.id}`} />
                                <Label htmlFor={`defectuoso-${vehiculo.id}`} className="text-amber-600 cursor-pointer text-sm">
                                    ⚠ Defectuoso / Dañado
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="faltante" id={`faltante-${vehiculo.id}`} />
                                <Label htmlFor={`faltante-${vehiculo.id}`} className="text-rose-600 cursor-pointer text-sm">
                                    ✗ No recibido
                                </Label>
                            </div>
                        </RadioGroup>
                    </div>

                    {/* Observación */}
                    <div className="md:col-span-2">
                        <label className="text-sm font-medium">Observaciones</label>
                        <Textarea
                            value={vehiculo.observacion}
                            onChange={(e) => onUpdateObservacion(vehiculo.id, e.target.value)}
                            placeholder={vehiculo.estado === 'recibido' ? "Opcional - Confirmar estado del vehículo" : "Describa el motivo o daños encontrados..."}
                            className="mt-1 text-sm resize-none"
                            rows={2}
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}