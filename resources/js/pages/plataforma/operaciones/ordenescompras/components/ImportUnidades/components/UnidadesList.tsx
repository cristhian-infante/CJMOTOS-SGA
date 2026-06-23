// components/ImportUnidades/components/UnidadesList.tsx
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Trash2, PackageOpen, ChevronLeft, ChevronRight, Pencil, Save, X } from 'lucide-react';
import { ProductoData, Unidad, MIN_ANIO, getMaxAnio } from '../types';
import { validarUnidad } from '../utils/validators';
import { toast } from 'sonner';

interface UnidadesListProps {
    producto: ProductoData;
    onEliminar: (productoId: number, index: number) => void;
    onEditar: (productoId: number, index: number, unidad: Unidad) => void;
}

const ITEMS_PER_PAGE = 5;

export default function UnidadesList({ producto, onEliminar, onEditar }: UnidadesListProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const [editIndex, setEditIndex] = useState<number | null>(null);
    const [editData, setEditData] = useState<Unidad | null>(null);
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    const totalUnidades = producto.unidades.length;
    const totalPages = Math.ceil(totalUnidades / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const currentUnidades = producto.unidades.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    const porcentaje = (producto.unidades.length / producto.cantidad_pedida) * 100;

    const startEdit = (index: number) => {
        setEditIndex(index);
        setEditData({ ...producto.unidades[index] });
        setValidationErrors({});
    };

    const cancelEdit = () => {
        setEditIndex(null);
        setEditData(null);
        setValidationErrors({});
    };

    const saveEdit = (globalIndex: number) => {
        if (!editData) return;

        const { isValid, errors } = validarUnidad(editData);
        
        if (!isValid) {
            setValidationErrors(errors);
            return;
        }

        onEditar(producto.producto_id, globalIndex, editData);
        setEditIndex(null);
        setEditData(null);
        setValidationErrors({});
        toast.success('Unidad actualizada');
    };

    if (producto.unidades.length === 0) {
        return (
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                            <PackageOpen className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                            <CardTitle className="text-base">
                                {producto.nombre}
                                <span className="text-sm font-normal text-muted-foreground ml-2">({producto.sku})</span>
                            </CardTitle>
                            <div className="flex gap-3 mt-1">
                                <Badge variant="secondary">Pedidas: {producto.cantidad_pedida}</Badge>
                                <Badge variant="outline">Registradas: 0</Badge>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="py-8 text-center text-muted-foreground">
                    <PackageOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>No hay unidades registradas</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex justify-between items-center flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                            <PackageOpen className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="text-base">
                                {producto.nombre}
                                <span className="text-sm font-normal text-muted-foreground ml-2">({producto.sku})</span>
                            </CardTitle>
                            <div className="flex gap-3 mt-1">
                                <Badge variant="secondary">Pedidas: {producto.cantidad_pedida}</Badge>
                                <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">
                                    Registradas: {producto.unidades.length}
                                </Badge>
                                <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                                    <div className="h-full bg-green-500 rounded-full" style={{ width: `${porcentaje}%` }} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/50">
                                <TableHead>Chasis</TableHead>
                                <TableHead>Motor</TableHead>
                                <TableHead>Color</TableHead>
                                <TableHead className="text-right">Año Fabricación</TableHead>
                                <TableHead className="text-right">Año Modelo</TableHead>
                                <TableHead className="text-center">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {currentUnidades.map((unidad, idx) => {
                                const globalIndex = startIndex + idx;
                                const isEditing = editIndex === globalIndex;

                                return (
                                    <TableRow key={globalIndex}>
                                        {isEditing ? (
                                            <>
                                                <TableCell>
                                                    <Input
                                                        value={editData?.nro_serie_chasis || ''}
                                                        onChange={(e) => setEditData(prev => ({ ...prev!, nro_serie_chasis: e.target.value.toUpperCase().slice(0, 17) }))}
                                                        className="font-mono text-sm w-48"
                                                        maxLength={17}
                                                        autoFocus
                                                    />
                                                    {validationErrors.chasis && <p className="text-red-500 text-xs mt-1">{validationErrors.chasis}</p>}
                                                </TableCell>
                                                <TableCell>
                                                    <Input
                                                         value={editData?.nro_motor || ''}
                                                            onChange={(e) => setEditData(prev => ({ ...prev!, nro_motor: e.target.value.toUpperCase().slice(0, 17) }))}
                                                            className="font-mono text-sm w-40"
                                                            maxLength={17}
                                                        />
                                                    {validationErrors.motor && <p className="text-red-500 text-xs mt-1">{validationErrors.motor}</p>}
                                                </TableCell>
                                                <TableCell>
                                                    <Input
                                                        value={editData?.color_nombre || ''}
                                                        onChange={(e) => setEditData(prev => ({ ...prev!, color_nombre: e.target.value }))}
                                                        className="w-28"
                                                    />
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Input
                                                        type="number"
                                                        value={editData?.anio_fabricacion || ''}
                                                        onChange={(e) => setEditData(prev => ({ ...prev!, anio_fabricacion: parseInt(e.target.value) }))}
                                                        className="w-24 text-right"
                                                        min={MIN_ANIO}
                                                        max={getMaxAnio()}
                                                    />
                                                    {validationErrors.anio_fabricacion && <p className="text-red-500 text-xs">{validationErrors.anio_fabricacion}</p>}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Input
                                                        type="number"
                                                        value={editData?.anio_modelo || ''}
                                                        onChange={(e) => setEditData(prev => ({ ...prev!, anio_modelo: parseInt(e.target.value) }))}
                                                        className="w-24 text-right"
                                                        min={MIN_ANIO}
                                                        max={getMaxAnio()}
                                                    />
                                                    {validationErrors.anio_modelo && <p className="text-red-500 text-xs">{validationErrors.anio_modelo}</p>}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <div className="flex justify-center gap-1">
                                                        <Button size="sm" variant="ghost" onClick={() => saveEdit(globalIndex)} className="text-green-600">
                                                            <Save className="h-4 w-4" />
                                                        </Button>
                                                        <Button size="sm" variant="ghost" onClick={cancelEdit} className="text-gray-500">
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </>
                                        ) : (
                                            <>
                                                <TableCell className="font-mono text-sm font-medium">{unidad.nro_serie_chasis}</TableCell>
                                                <TableCell className="font-mono text-sm">{unidad.nro_motor}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="bg-muted">
                                                        {unidad.color_nombre}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">{unidad.anio_fabricacion}</TableCell>
                                                <TableCell className="text-right">{unidad.anio_modelo}</TableCell>
                                                <TableCell className="text-center">
                                                    <div className="flex justify-center gap-1">
                                                        <Button size="sm" variant="ghost" onClick={() => startEdit(globalIndex)} className="text-blue-600">
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                        <Button size="sm" variant="ghost" onClick={() => onEliminar(producto.producto_id, globalIndex)} className="text-red-500">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </>
                                        )}
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>

                {/* Paginación */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-4 pt-2 border-t">
                        <div className="text-sm text-muted-foreground">
                            Mostrando {startIndex + 1} - {Math.min(startIndex + ITEMS_PER_PAGE, totalUnidades)} de {totalUnidades}
                        </div>
                        <div className="flex gap-1">
                            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <span className="px-3 py-1 text-sm">
                                Página {currentPage} de {totalPages}
                            </span>
                            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}