// components/ImportUnidades/components/ExcelImportSection.tsx
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, FileSpreadsheet, Loader2, XCircle, Info, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { ProductoVehiculo, getCurrentYear, MIN_ANIO, getMaxAnio } from '../types';

interface ExcelImportSectionProps {
    compraNumero: string;
    productos: ProductoVehiculo[];
    onImport: (unidades: any[]) => void;
}

export default function ExcelImportSection({ compraNumero, productos, onImport }: ExcelImportSectionProps) {
    const [uploading, setUploading] = useState(false);
    const [errores, setErrores] = useState<string[]>([]);
    const [showConfirm, setShowConfirm] = useState(false);
    const [validosTemp, setValidosTemp] = useState<any[]>([]);

    const descargarPlantilla = () => {
        const wb = XLSX.utils.book_new();
        const anioActual = getCurrentYear();

        // Hoja de instrucciones
        const instrucciones = [
            ['📋 INSTRUCCIONES PARA LLENAR LA PLANTILLA'],
            [''],
            ['✅ PASO 1: Complete SOLO los campos marcados como "REEMPLAZAR"'],
            ['✅ PASO 2: NO modifique el número de PRODUCTO_ID'],
            ['✅ PASO 3: NO elimine ni agregue filas'],
            ['✅ PASO 4: Los números de chasis y motor deben ser ÚNICOS en todo el sistema'],
            ['✅ PASO 5: Los años deben estar entre 1980 y ' + getMaxAnio()],
            [''],
            ['📊 TOTAL DE FILAS REQUERIDAS: ' + productos.reduce((s, p) => s + p.cantidad_pedida, 0)],
            [''],
            ['📞 ¿Problemas? Contacte al administrador']
        ];
        const wsInst = XLSX.utils.aoa_to_sheet(instrucciones);
        wsInst['!cols'] = [{ wch: 70 }];

        // Hoja de datos con las columnas correctas
        const datos: any[][] = [
            ['PRODUCTO_ID', 'NRO_CHASIS', 'NRO_MOTOR', 'COLOR', 'ANIO_FABRICACION', 'ANIO_MODELO']
        ];

        productos.forEach(producto => {
            for (let i = 1; i <= producto.cantidad_pedida; i++) {
                datos.push([
                    producto.producto_id,
                    `REEMPLAZAR_CHASIS_${i}`,
                    `REEMPLAZAR_MOTOR_${i}`,
                    'NEGRO',
                    anioActual,
                    anioActual
                ]);
            }
        });

        const wsDat = XLSX.utils.aoa_to_sheet(datos);
        wsDat['!cols'] = [
            { wch: 15 },  // PRODUCTO_ID
            { wch: 35 },  // NRO_CHASIS
            { wch: 30 },  // NRO_MOTOR
            { wch: 15 },  // COLOR
            { wch: 15 },  // ANIO_FABRICACION
            { wch: 15 }   // ANIO_MODELO
        ];

        XLSX.utils.book_append_sheet(wb, wsInst, 'INSTRUCCIONES');
        XLSX.utils.book_append_sheet(wb, wsDat, 'DATOS');
        XLSX.writeFile(wb, `plantilla_importacion_${compraNumero}.xlsx`);
    };

    const normalizarDatos = (row: any) => {
        const getValue = (keys: string[]) => {
            for (const key of keys) {
                const val = row[key];
                if (val !== undefined && val !== null && val !== '') {
                    return val;
                }
                const lowerKey = key.toLowerCase();
                for (const [k, v] of Object.entries(row)) {
                    if (k.toLowerCase() === lowerKey && v !== undefined && v !== null && v !== '') {
                        return v;
                    }
                }
            }
            return undefined;
        };

        const anioFabricacion = getValue(['ANIO_FABRICACION', 'ANIO FABRICACION', 'año_fabricacion', 'anio_fabricacion', 'FABRICACION']);
        const anioModelo = getValue(['ANIO_MODELO', 'ANIO MODELO', 'año_modelo', 'anio_modelo', 'MODELO']);

        return {
            producto_id: getValue(['PRODUCTO_ID', 'PRODUCTO ID', 'ID_PRODUCTO', 'producto_id', 'id_producto']),
            chasis: getValue(['NRO_CHASIS', 'CHASIS', 'NRO_SERIE', 'SERIE', 'nro_chasis', 'chasis']),
            motor: getValue(['NRO_MOTOR', 'MOTOR', 'nro_motor', 'motor']),
            color: getValue(['COLOR', 'color']) || 'No especificado',
            anio_fabricacion: anioFabricacion ? Number(anioFabricacion) : getCurrentYear(),
            anio_modelo: anioModelo ? Number(anioModelo) : getCurrentYear(),
        };
    };

    const validarUnidades = (datos: any[]): { validos: any[], errores: string[] } => {
        const validos: any[] = [];
        const erroresList: string[] = [];
        const anioActual = getCurrentYear();
        const maxAnio = getMaxAnio();

        const cantidadesEsperadas = new Map<number, number>();
        productos.forEach(p => {
            cantidadesEsperadas.set(p.producto_id, p.cantidad_pedida);
        });

        const conteoPorProducto = new Map<number, number>();
        const chasisRegistrados = new Set<string>();
        const motoresRegistrados = new Set<string>();

        datos.forEach((fila, idx) => {
            const numFila = idx + 2;
            const datosNorm = normalizarDatos(fila);

            const productoId = Number(datosNorm.producto_id);
            const chasis = datosNorm.chasis?.toString().trim().toUpperCase();
            const motor = datosNorm.motor?.toString().trim().toUpperCase();
            const color = datosNorm.color?.toString().trim() || 'No especificado';
            let anioFabricacion = Number(datosNorm.anio_fabricacion);
            let anioModelo = Number(datosNorm.anio_modelo);

            if (isNaN(anioFabricacion)) anioFabricacion = anioActual;
            if (isNaN(anioModelo)) anioModelo = anioActual;

            // Validar PRODUCTO_ID
            if (isNaN(productoId) || productoId <= 0) {
                erroresList.push(`Fila ${numFila}: PRODUCTO_ID inválido o vacío`);
                return;
            }

            if (!cantidadesEsperadas.has(productoId)) {
                erroresList.push(`Fila ${numFila}: Producto ID ${productoId} no pertenece a esta compra`);
                return;
            }

            // Validar chasis
            if (!chasis || chasis === '') {
                erroresList.push(`Fila ${numFila}: Número de chasis vacío`);
                return;
            }

            if (chasis.includes('REEMPLAZAR')) {
                erroresList.push(`Fila ${numFila}: Debe reemplazar el valor de ejemplo del chasis`);
                return;
            }

            if (chasisRegistrados.has(chasis)) {
                erroresList.push(`Fila ${numFila}: El chasis "${chasis}" está duplicado en el archivo`);
                return;
            }
            chasisRegistrados.add(chasis);

            // Validar motor
            if (!motor || motor === '') {
                erroresList.push(`Fila ${numFila}: Número de motor vacío`);
                return;
            }

            if (motor.includes('REEMPLAZAR')) {
                erroresList.push(`Fila ${numFila}: Debe reemplazar el valor de ejemplo del motor`);
                return;
            }

            if (motoresRegistrados.has(motor)) {
                erroresList.push(`Fila ${numFila}: El motor "${motor}" está duplicado en el archivo`);
                return;
            }
            motoresRegistrados.add(motor);

            // Validar años
            if (anioFabricacion < MIN_ANIO || anioFabricacion > maxAnio) {
                erroresList.push(`Fila ${numFila}: Año Fabricación ${anioFabricacion} inválido (debe estar entre ${MIN_ANIO} y ${maxAnio})`);
                return;
            }

            if (anioModelo < MIN_ANIO || anioModelo > maxAnio) {
                erroresList.push(`Fila ${numFila}: Año Modelo ${anioModelo} inválido (debe estar entre ${MIN_ANIO} y ${maxAnio})`);
                return;
            }

            // Validar cantidad
            const cantidadActual = conteoPorProducto.get(productoId) || 0;
            const cantidadMaxima = cantidadesEsperadas.get(productoId) || 0;

            if (cantidadActual + 1 > cantidadMaxima) {
                const producto = productos.find(p => p.producto_id === productoId);
                erroresList.push(`Fila ${numFila}: Se excede la cantidad máxima (${cantidadMaxima}) para "${producto?.producto?.nombre || productoId}"`);
                return;
            }

            conteoPorProducto.set(productoId, cantidadActual + 1);

            validos.push({
                producto_id: productoId,
                nro_serie_chasis: chasis,
                nro_motor: motor,
                color_nombre: color,
                anio_fabricacion: anioFabricacion,
                anio_modelo: anioModelo,
            });
        });

        // Verificar cantidades faltantes
        for (const [productoId, cantidadEsperada] of cantidadesEsperadas) {
            const cantidadRegistrada = conteoPorProducto.get(productoId) || 0;
            if (cantidadRegistrada < cantidadEsperada) {
                const producto = productos.find(p => p.producto_id === productoId);
                erroresList.push(`❌ Faltan ${cantidadEsperada - cantidadRegistrada} unidad(es) para "${producto?.producto?.nombre || productoId}"`);
            }
        }

        return { validos, errores: erroresList };
    };

    const procesarArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const ext = file.name.split('.').pop()?.toLowerCase();
        if (!['xlsx', 'xls', 'csv'].includes(ext || '')) {
            setErrores(['Formato no válido. Use archivos .xlsx, .xls o .csv']);
            return;
        }

        setUploading(true);
        setErrores([]);
        setValidosTemp([]);

        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const data = new Uint8Array(ev.target?.result as ArrayBuffer);
                const workbook = XLSX.read(data, { type: 'array' });

                let sheetName = workbook.SheetNames.find(name =>
                    name.toUpperCase() === 'DATOS' ||
                    name.toUpperCase().includes('DATA')
                );
                if (!sheetName) sheetName = workbook.SheetNames[0];

                const sheet = workbook.Sheets[sheetName];
                const rows = XLSX.utils.sheet_to_json(sheet);

                if (!rows || rows.length === 0) {
                    setErrores(['No se encontraron datos en el archivo']);
                    setUploading(false);
                    return;
                }

                const { validos, errores: erroresValidacion } = validarUnidades(rows);

                if (erroresValidacion.length > 0) {
                    setErrores(erroresValidacion);
                    setUploading(false);
                    return;
                }

                if (validos.length === 0) {
                    setErrores(['No hay datos válidos para importar']);
                    setUploading(false);
                    return;
                }

                setValidosTemp(validos);
                setShowConfirm(true);
                setUploading(false);

            } catch (err) {
                console.error('Error:', err);
                setErrores(['Error al leer el archivo. Verifique el formato.']);
                setUploading(false);
            }
        };

        reader.onerror = () => {
            setErrores(['Error al leer el archivo']);
            setUploading(false);
        };

        reader.readAsArrayBuffer(file);
        e.target.value = '';
    };

    const confirmarImportacion = () => {
        setShowConfirm(false);
        onImport(validosTemp);
        setValidosTemp([]);
    };

    const totalUnidades = productos.reduce((s, p) => s + p.cantidad_pedida, 0);

    return (
        <>
            {/* Modal de confirmación */}
            {showConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-card rounded-lg shadow-xl w-full max-w-md mx-4">
                        <div className="p-5 border-b">
                            <h3 className="text-lg font-medium">Confirmar Importación</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <p>Se importarán <strong className="text-primary">{validosTemp.length}</strong> de <strong>{totalUnidades}</strong> unidades.</p>
                            <div className="bg-muted p-3 rounded-lg max-h-40 overflow-auto">
                                <p className="text-xs font-medium mb-2">Vista previa (primeras 5):</p>
                                {validosTemp.slice(0, 5).map((item, i) => (
                                    <div key={i} className="text-xs font-mono py-0.5">
                                        {item.nro_serie_chasis} | {item.nro_motor} | {item.anio_fabricacion}/{item.anio_modelo}
                                    </div>
                                ))}
                                {validosTemp.length > 5 && (
                                    <div className="text-xs text-muted-foreground pt-1">... y {validosTemp.length - 5} más</div>
                                )}
                            </div>
                            <div className="bg-amber-50 dark:bg-amber-950/20 p-3 rounded-lg text-sm">
                                <p className="font-medium text-amber-800 dark:text-amber-400">⚠️ Importante:</p>
                                <p className="text-xs text-amber-700 dark:text-amber-500">Esta acción no se puede deshacer. Verifique que los datos sean correctos.</p>
                            </div>
                        </div>
                        <div className="bg-muted/50 p-4 flex justify-end gap-3 rounded-b-lg">
                            <Button variant="outline" onClick={() => setShowConfirm(false)}>Cancelar</Button>
                            <Button onClick={confirmarImportacion}>Confirmar Importación</Button>
                        </div>
                    </div>
                </div>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <FileSpreadsheet className="h-5 w-5" />
                        Importar desde Excel/CSV
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                    {/* Tabla de productos */}
                    <div className="border rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-muted">
                                <tr>
                                    <th className="p-3 text-left font-medium">Producto</th>
                                    <th className="p-3 text-left font-medium">SKU</th>
                                    <th className="p-3 text-left font-medium">Cantidad</th>
                                    <th className="p-3 text-left font-medium">ID</th>
                                </tr>
                            </thead>
                            <tbody>
                                {productos.map((p, idx) => (
                                    <tr key={idx} className="border-t">
                                        <td className="p-3">{p.producto?.nombre || 'Producto'}</td>
                                        <td className="p-3 font-mono text-xs">{p.producto?.codigo_sku}</td>
                                        <td className="p-3 font-medium">{p.cantidad_pedida}</td>
                                        <td className="p-3 font-mono text-xs">{p.producto_id}</td>
                                    </tr>
                                ))}
                                <tr className="bg-muted/50 font-medium">
                                    <td className="p-3">Total</td>
                                    <td className="p-3">-</td>
                                    <td className="p-3">{totalUnidades} unidades</td>
                                    <td className="p-3">-</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Alert con instrucciones */}
                    <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                            <p className="font-medium mb-1">📋 Formato esperado del archivo:</p>
                            <ul className="list-disc list-inside text-sm space-y-0.5">
                                <li><strong>PRODUCTO_ID</strong> - NO modificar (ej: 4, 5, 6)</li>
                                <li><strong>NRO_CHASIS</strong> - REEMPLAZAR por el número de chasis</li>
                                <li><strong>NRO_MOTOR</strong> - REEMPLAZAR por el número de motor</li>
                                <li><strong>COLOR</strong> - Color de la unidad (opcional)</li>
                                <li><strong>ANIO_FABRICACION</strong> - Año de fabricación (ej: 2024)</li>
                                <li><strong>ANIO_MODELO</strong> - Año del modelo (ej: 2025)</li>
                            </ul>
                        </AlertDescription>
                    </Alert>

                    {/* Botones */}
                    <div className="flex flex-wrap gap-3">
                        <Button variant="outline" onClick={descargarPlantilla}>
                            <Download className="h-4 w-4 mr-2" />
                            Descargar Plantilla
                        </Button>
                        <div className="relative">
                            <Input
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={procesarArchivo}
                                disabled={uploading}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full"
                            />
                            <Button variant="outline" disabled={uploading}>
                                {uploading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
                                {uploading ? 'Procesando...' : 'Subir Archivo'}
                            </Button>
                        </div>
                    </div>

                    {/* Errores */}
                    {errores.length > 0 && (
                        <Alert variant="destructive">
                            <XCircle className="h-4 w-4" />
                            <AlertDescription>
                                <p className="font-medium mb-1">Se encontraron errores:</p>
                                <ul className="list-disc list-inside text-sm max-h-48 overflow-auto space-y-1">
                                    {errores.slice(0, 15).map((err, i) => (
                                        <li key={i} className="text-xs">{err}</li>
                                    ))}
                                    {errores.length > 15 && (
                                        <li className="text-xs text-muted-foreground">... y {errores.length - 15} errores más</li>
                                    )}
                                </ul>
                            </AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>
        </>
    );
}