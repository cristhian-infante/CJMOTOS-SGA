// components/ImportUnidades/components/ManualImportForm.tsx
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, AlertCircle } from 'lucide-react';
import { ProductoVehiculo, Unidad, getCurrentYear, MIN_ANIO, getMaxAnio } from '../types';
import { validarUnidad } from '../utils/validators';

// Importar toast
import { toast } from 'sonner';
interface ManualImportFormProps {
    productos: ProductoVehiculo[];
    onAgregar: (productoId: number, unidad: Unidad) => void;
}

const initialFormState = {
    producto_id: '',
    nro_serie_chasis: '',
    nro_motor: '',
    color_nombre: '',
    anio_fabricacion: getCurrentYear(),
    anio_modelo: getCurrentYear(),
};

export default function ManualImportForm({ productos, onAgregar }: ManualImportFormProps) {
    const [form, setForm] = useState(initialFormState);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [localError, setLocalError] = useState<string | null>(null);

    const productoSeleccionado = productos.find(p => p.producto_id === Number(form.producto_id));
    const disponibles = productoSeleccionado
        ? productoSeleccionado.cantidad_pedida - (productoSeleccionado.cantidad_recibida || 0)
        : 0;

    const handleSubmit = () => {
        if (!form.producto_id) {
            toast.error('Seleccione un producto');
            return;
        }

        if (disponibles <= 0) {
            setLocalError(`No hay más unidades disponibles (máximo ${productoSeleccionado?.cantidad_pedida})`);
            setTimeout(() => setLocalError(null), 3000);
            return;
        }

        const { isValid, errors: validationErrors } = validarUnidad({
            nro_serie_chasis: form.nro_serie_chasis,
            nro_motor: form.nro_motor,
            anio_fabricacion: form.anio_fabricacion,
            anio_modelo: form.anio_modelo,
        });

        if (!isValid) {
            setErrors(validationErrors);
            return;
        }

        setErrors({});
        onAgregar(Number(form.producto_id), {
            nro_serie_chasis: form.nro_serie_chasis.toUpperCase().trim(),
            nro_motor: form.nro_motor.toUpperCase().trim(),
            color_nombre: form.color_nombre.trim() || 'No especificado',
            anio_fabricacion: form.anio_fabricacion,
            anio_modelo: form.anio_modelo,
        });

        setForm({ ...initialFormState, producto_id: form.producto_id });
        setLocalError(null);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Registrar Nueva Unidad</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
                {localError && (
                    <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg p-3">
                        <p className="text-sm text-red-600 dark:text-red-400">{localError}</p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Producto */}
                    <div className="space-y-2">
                        <Label>Producto *</Label>
                        <Select 
                            value={form.producto_id} 
                            onValueChange={(v) => setForm({ ...initialFormState, producto_id: v })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Seleccionar" />
                            </SelectTrigger>
                            <SelectContent>
                                {productos.map(p => {
                                    const disponiblesCount = p.cantidad_pedida - (p.cantidad_recibida || 0);
                                    return (
                                        <SelectItem key={p.id} value={p.producto_id.toString()}>
                                            {p.producto?.nombre} - {disponiblesCount}/{p.cantidad_pedida} disponibles
                                        </SelectItem>
                                    );
                                })}
                            </SelectContent>
                        </Select>
                        {disponibles > 0 && (
                            <p className="text-xs text-green-600">✅ Disponibles: {disponibles} unidades</p>
                        )}
                    </div>

                    {/* Color */}
                    <div className="space-y-2">
                        <Label>Color</Label>
                        <Input
                            value={form.color_nombre}
                            onChange={(e) => setForm({ ...form, color_nombre: e.target.value })}
                            placeholder="Ej: Negro, Rojo, Azul"
                        />
                        <p className="text-xs text-muted-foreground">Opcional</p>
                    </div>

                    {/* Chasis */}
                    <div className="space-y-2">
                        <Label>Número de Chasis *</Label>
                        <Input
                            value={form.nro_serie_chasis}
                            onChange={(e) => setForm({ ...form, nro_serie_chasis: e.target.value.toUpperCase().slice(0, 17) })}
                            placeholder="Ej: 93HXR150L7M1002301"
                            maxLength={17}
                            className={`font-mono uppercase ${errors.chasis ? 'border-red-500' : ''}`}
                        />
                        <p className="text-xs text-muted-foreground">Máximo 17 caracteres</p>
                        {errors.chasis && <p className="text-red-500 text-xs">{errors.chasis}</p>}
                    </div>

                    {/* Motor */}
                    <div className="space-y-2">
                        <Label>Número de Motor *</Label>
                        <Input
                            value={form.nro_motor}
                            onChange={(e) => setForm({ ...form, nro_motor: e.target.value.toUpperCase().slice(0, 17) })}
                            placeholder="Ej: XR150LE-9023401"
                            maxLength={17}
                            className={`font-mono uppercase ${errors.motor ? 'border-red-500' : ''}`}
                        />
                        <p className="text-xs text-muted-foreground">Máximo 17 caracteres</p>
                        {errors.motor && <p className="text-red-500 text-xs">{errors.motor}</p>}
                    </div>

                    {/* Año Fabricación */}
                    <div className="space-y-2">
                        <Label>Año Fabricación *</Label>
                        <Input
                            type="number"
                            value={form.anio_fabricacion}
                            onChange={(e) => setForm({ ...form, anio_fabricacion: parseInt(e.target.value) || getCurrentYear() })}
                            min={MIN_ANIO}
                            max={getMaxAnio()}
                            className={errors.anio_fabricacion ? 'border-red-500' : ''}
                        />
                        {errors.anio_fabricacion && <p className="text-red-500 text-xs">{errors.anio_fabricacion}</p>}
                    </div>

                    {/* Año Modelo */}
                    <div className="space-y-2">
                        <Label>Año Modelo *</Label>
                        <Input
                            type="number"
                            value={form.anio_modelo}
                            onChange={(e) => setForm({ ...form, anio_modelo: parseInt(e.target.value) || getCurrentYear() })}
                            min={MIN_ANIO}
                            max={getMaxAnio()}
                            className={errors.anio_modelo ? 'border-red-500' : ''}
                        />
                        {errors.anio_modelo && <p className="text-red-500 text-xs">{errors.anio_modelo}</p>}
                    </div>
                </div>

                <Button onClick={handleSubmit} disabled={disponibles === 0} className="w-full md:w-auto">
                    <Plus className="h-4 w-4 mr-2" /> Agregar Unidad
                </Button>
            </CardContent>
        </Card>
    );
}
