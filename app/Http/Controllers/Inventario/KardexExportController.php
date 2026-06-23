<?php

namespace App\Http\Controllers\Inventario;

use App\Http\Controllers\Controller;
use App\Models\Inventario\Kardex;
use Illuminate\Http\Request;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Barryvdh\DomPDF\Facade\Pdf;

class KardexExportController extends Controller
{
    public function export(Request $request)
{
    try {
        $kardex = $this->getFilteredKardex($request);
        
        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        
        // Título
        $sheet->setCellValue('A1', 'REPORTE KARDEX - CJ MOTOS');
        $sheet->mergeCells('A1:L1');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(14);
        $sheet->getStyle('A1')->getAlignment()->setHorizontal(Alignment::HORIZONTAL_CENTER);
        
        // Fecha
        $sheet->setCellValue('A2', 'Generado: ' . now()->format('d/m/Y H:i:s'));
        $sheet->mergeCells('A2:L2');
        
        // Filtros aplicados
        $fila = 3;
        if ($request->producto_id) {
            $producto = \App\Models\Inventario\Producto::find($request->producto_id);
            $sheet->setCellValue('A' . $fila, 'Producto: ' . ($producto->nombre ?? 'N/A'));
            $sheet->mergeCells('A' . $fila . ':L' . $fila);
            $fila++;
        }
        if ($request->sucursal_id) {
            $sucursal = \App\Models\General\Sucursal::find($request->sucursal_id);
            $sheet->setCellValue('A' . $fila, 'Sucursal: ' . ($sucursal->nombre ?? 'N/A'));
            $sheet->mergeCells('A' . $fila . ':L' . $fila);
            $fila++;
        }
        if ($request->fecha_desde) {
            $sheet->setCellValue('A' . $fila, 'Desde: ' . $request->fecha_desde);
            $sheet->mergeCells('A' . $fila . ':L' . $fila);
            $fila++;
        }
        if ($request->fecha_hasta) {
            $sheet->setCellValue('A' . $fila, 'Hasta: ' . $request->fecha_hasta);
            $sheet->mergeCells('A' . $fila . ':L' . $fila);
            $fila++;
        }
        
        $fila += 1;
        
        // Headers
        $headers = ['FECHA', 'PRODUCTO', 'SUCURSAL', 'TIPO', 'LOTE/VIN', 'ENTRADA', 'SALIDA', 'SALDO', 'COSTO UNIT.', 'VALOR TOTAL', 'DOCUMENTO', 'USUARIO'];
        $columna = 'A';
        foreach ($headers as $header) {
            $sheet->setCellValue($columna++ . $fila, $header);
        }
        
        // Estilo headers
        $sheet->getStyle('A' . $fila . ':L' . $fila)->getFont()->setBold(true);
        $sheet->getStyle('A' . $fila . ':L' . $fila)->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()->setARGB('FFE0E0E0');
        
        // Datos
        $fila++;
        foreach ($kardex as $item) {
            $esEntrada = $item->cantidad > 0;
            $esSalida = $item->cantidad < 0;
            $cantidadAbs = abs($item->cantidad);
            $valorTotal = $cantidadAbs * ($item->costo_unitario ?? 0);
            
            $sheet->setCellValue('A' . $fila, $item->fecha_movimiento->format('d/m/Y H:i:s'));
            $sheet->setCellValue('B' . $fila, $item->producto->nombre ?? 'N/A');
            $sheet->setCellValue('C' . $fila, $item->sucursal->nombre ?? 'N/A');
            $sheet->setCellValue('D' . $fila, $this->getTipoMovimientoLabel($item->tipo_movimiento));
            $sheet->setCellValue('E' . $fila, $item->lote->numero_lote ?? ($item->unidad_fisica->nro_serie_chasis ?? '-'));
            $sheet->setCellValue('F' . $fila, $esEntrada ? $cantidadAbs : '-');
            $sheet->setCellValue('G' . $fila, $esSalida ? $cantidadAbs : '-');
            $sheet->setCellValue('H' . $fila, $item->stock_nuevo);
            $sheet->setCellValue('I' . $fila, number_format($item->costo_unitario ?? 0, 2));
            $sheet->setCellValue('J' . $fila, number_format($valorTotal, 2));
            $sheet->setCellValue('K' . $fila, $this->getDocumentoTipo($item->referencia_type) . ' #' . $item->referencia_id);
            $sheet->setCellValue('L' . $fila, $item->creado_por->nombres ?? 'Sistema');
            
            $fila++;
        }
        
        // Auto tamaño columnas
        foreach (range('A', 'L') as $col) {
            $sheet->getColumnDimension($col)->setAutoSize(true);
        }
        
        // Guardar en archivo temporal
        $filename = 'kardex_' . now()->format('Y-m-d_His') . '.xlsx';
        $tempPath = storage_path('app/temp/' . $filename);
        
        if (!is_dir(storage_path('app/temp'))) {
            mkdir(storage_path('app/temp'), 0777, true);
        }
        
        $writer = new Xlsx($spreadsheet);
        $writer->save($tempPath);
        
        // Descargar y eliminar después
        return response()->download($tempPath, $filename)->deleteFileAfterSend(true);
        
    } catch (\Exception $e) {
        \Log::error('Error en exportación: ' . $e->getMessage());
        return back()->with('error', 'Error al exportar: ' . $e->getMessage());
    }
}
    
    public function print(Request $request)
    {
        $kardex = $this->getFilteredKardex($request);
        
        $html = $this->generatePDFHTML($kardex, $request);
        $pdf = Pdf::loadHTML($html);
        
        return $pdf->stream('kardex_' . now()->format('Y-m-d_His') . '.pdf');
    }
    
    private function getFilteredKardex(Request $request)
    {
        // ✅ CORREGIDO: usar los nombres correctos de las relaciones
        $query = Kardex::with([
            'producto', 
            'sucursal', 
            'lote', 
            'unidad_fisica',  // ← CORREGIDO (guión bajo, no camelCase)
            'creado_por'      // ← CORREGIDO (creado_por, no createdBy)
        ]);
        
        if ($request->filled('producto_id')) {
            $query->where('producto_id', $request->producto_id);
        }
        if ($request->filled('sucursal_id')) {
            $query->where('sucursal_id', $request->sucursal_id);
        }
        if ($request->filled('fecha_desde')) {
            $query->whereDate('fecha_movimiento', '>=', $request->fecha_desde);
        }
        if ($request->filled('fecha_hasta')) {
            $query->whereDate('fecha_movimiento', '<=', $request->fecha_hasta);
        }
        
        return $query->orderBy('fecha_movimiento', 'desc')
            ->orderBy('id', 'desc')
            ->get();
    }
    
    private function getTipoMovimientoLabel(string $tipo): string
    {
        $labels = [
            'ENTRADA_COMPRA' => 'Compra',
            'SALIDA_VENTA' => 'Venta',
            'TRANSFERENCIA_ENTRADA' => 'Transferencia +',
            'TRANSFERENCIA_SALIDA' => 'Transferencia -',
            'AJUSTE_INVENTARIO' => 'Ajuste',
            'DEVOLUCION_CLIENTE' => 'Devolución Cliente',
            'DEVOLUCION_PROVEEDOR' => 'Devolución Proveedor',
        ];
        return $labels[$tipo] ?? $tipo;
    }
    
    private function getDocumentoTipo(?string $referenciaType): string
    {
        $mapping = [
            'App\\Models\\Compras\\Compra' => 'COMPRA',
            'App\\Models\\Ventas\\Venta' => 'VENTA',
            'App\\Models\\Logistica\\Transferencia' => 'TRANSFERENCIA',
            'App\\Models\\Inventario\\AjusteStock' => 'AJUSTE',
        ];
        return $mapping[$referenciaType] ?? 'SISTEMA';
    }
    
    private function generatePDFHTML($kardex, $request)
    {
        $html = '<!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Reporte Kardex</title>
            <style>
                body { font-family: Helvetica, sans-serif; font-size: 10px; margin: 20px; }
                h1 { text-align: center; font-size: 16px; }
                table { width: 100%; border-collapse: collapse; }
                th { background: #e0e0e0; border: 1px solid #999; padding: 6px; }
                td { border: 1px solid #ccc; padding: 4px 6px; }
                .text-right { text-align: right; }
                .footer { text-align: center; margin-top: 20px; font-size: 8px; color: #666; }
            </style>
        </head>
        <body>
            <h1>REPORTE KARDEX</h1>
            <p>Generado: ' . now()->format('d/m/Y H:i:s') . '</p>
            <table>
                <thead>
                    <tr>
                        <th>FECHA</th>
                        <th>PRODUCTO</th>
                        <th>SUCURSAL</th>
                        <th>TIPO</th>
                        <th class="text-right">ENTRADA</th>
                        <th class="text-right">SALIDA</th>
                        <th class="text-right">SALDO</th>
                        <th>DOCUMENTO</th>
                    </tr>
                </thead>
                <tbody>';
        
        foreach ($kardex as $item) {
            $esEntrada = $item->cantidad > 0;
            $cantidadAbs = abs($item->cantidad);
            
            $html .= '<tr>
                <td>' . $item->fecha_movimiento->format('d/m/Y H:i') . '</td>
                <td>' . ($item->producto->nombre ?? 'N/A') . '</td>
                <td>' . ($item->sucursal->nombre ?? 'N/A') . '</td>
                <td>' . $this->getTipoMovimientoLabel($item->tipo_movimiento) . '</td>
                <td class="text-right">' . ($esEntrada ? $cantidadAbs : '-') . '</td>
                <td class="text-right">' . (!$esEntrada && $item->cantidad != 0 ? $cantidadAbs : '-') . '</td>
                <td class="text-right">' . $item->stock_nuevo . '</td>
                <td>' . $this->getDocumentoTipo($item->referencia_type) . ' #' . $item->referencia_id . '</td>
            </tr>';
        }
        
        $html .= '</tbody>
            </table>
            <div class="footer">
                Este reporte es generado automáticamente por CJ MOTOS SGA
            </div>
        </body>
        </html>';
        
        return $html;
    }
}