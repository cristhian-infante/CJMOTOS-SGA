<?php

namespace App\Http\Controllers;

use App\Models\Compras\Compra;
use App\Models\Logistica\Transferencia;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use App\Models\Logistica\ContenedorLpn;
use Picqer\Barcode\BarcodeGeneratorPNG;

class PackingListController extends Controller
{
    /**
     * Generar packing list por NÚMERO DE ORDEN
     * Para RECEPCIÓN DE OC - Una página por cada vehículo/unidad
     * 
     * @param string $numeroOrden Ejemplo: OC-2026-0003
     */
    public function desdeOCPorOrden($numeroOrden)
    {
        try {
            // ⏱️ Para depuración de tiempo
            $startTime = microtime(true);
            
            // 🔍 Buscar la compra
            $compra = Compra::with([
                'proveedor',
                'sucursal_destino',
                'detalles_compra' => function($query) {
                    $query->with(['producto', 'lote']);
                },
                'unidadesFisicas' => function($query) {
                    $query->with([
                        'producto',
                        'lote',
                        'lpnContenidos.contenedorLpn'
                    ])->whereIn('estado_stock', ['pendiente', 'confirmado', 'en_transito', 'en_recepcion', 'disponible']);
                }
            ])->where('numero_orden', $numeroOrden)->first();
            
            if (!$compra) {
                abort(404, "No se encontró la compra con número: " . $numeroOrden);
            }
            
            // 📦 Preparar items
            $items = [];
            $MAX_PAGINAS = 200; // Límite de seguridad: máximo 200 páginas
            
            // ===========================================================
            // 1️⃣ PROCESAR VEHÍCULOS (Unidades Físicas)
            // ===========================================================
            foreach ($compra->unidadesFisicas as $unidad) {
                if (count($items) >= $MAX_PAGINAS) break;
                
                $lpn = $unidad->lpnContenidos->first()?->contenedorLpn;
                
                $items[] = (object) [
                    'tipo' => 'vehiculo',
                    'codigo_barras' => $unidad->nro_serie_chasis,
                    'codigo_legible' => $unidad->nro_serie_chasis,
                    'producto_nombre' => $unidad->producto->nombre ?? 'N/A',
                    'producto_sku' => $unidad->producto->codigo_sku ?? 'N/A',
                    'color' => $unidad->color_nombre ?? 'N/A',
                    'nro_motor' => $unidad->nro_motor ?? 'N/A',
                    'lote' => $unidad->lote->numero_lote ?? 'N/A',
                    'lpn_codigo' => $lpn ? $lpn->codigo_lpn : null,
                    'cantidad' => 1,
                ];
            }
            
            // ===========================================================
            // 2️⃣ PROCESAR PRODUCTOS GENERALES (AGREGADOS, no uno por uno)
            // ===========================================================
            foreach ($compra->detalles_compra as $detalle) {
                if (count($items) >= $MAX_PAGINAS) break;
                
                // Verificar si es vehículo
                $esVehiculo = isset($detalle->producto) && $detalle->producto->es_vehiculo == 1;
                
                if (!$esVehiculo && isset($detalle->producto)) {
                    // ✅ IMPORTANTE: Una SOLA página por producto general (no una por cada unidad)
                    // Esto evita generar 300 páginas para 300 aceites
                    
                    $cantidad = $detalle->cantidad_recibida > 0 
                        ? $detalle->cantidad_recibida 
                        : $detalle->cantidad_pedida;
                    
                    $items[] = (object) [
                        'tipo' => 'producto_general',
                        'codigo_barras' => $detalle->producto->codigo_barras ?? $detalle->producto->codigo_sku,
                        'codigo_legible' => $detalle->producto->codigo_sku,
                        'producto_nombre' => $detalle->producto->nombre,
                        'producto_sku' => $detalle->producto->codigo_sku,
                        'lote' => $detalle->lote->numero_lote ?? 'Sin lote',
                        'cantidad' => $cantidad,  // Cantidad total, no 1
                        'precio_unitario' => $detalle->precio_unitario,
                    ];
                }
            }
            
            // Si no hay items, mostrar error
            if (empty($items)) {
                return response()->json([
                    'error' => 'No hay productos para generar packing list',
                    'compra_id' => $compra->id,
                    'numero_orden' => $compra->numero_orden,
                    'total_detalles' => $compra->detalles_compra->count(),
                    'total_vehiculos' => $compra->unidadesFisicas->count(),
                ], 404);
            }
            
            // ⏱️ Tiempo de procesamiento
            $processTime = round((microtime(true) - $startTime) * 1000, 2);
            
            // Generar PDF
            $pdf = Pdf::loadView('pdf.packing-list-oc', [
                'compra' => $compra,
                'items' => $items,
                'fechaGeneracion' => now(),
                'total_items' => count($items),
                'total_vehiculos' => $compra->unidadesFisicas->count(),
                'total_productos' => count(array_filter($items, function($item) {
                    return $item->tipo == 'producto_general';
                })),
                'process_time' => $processTime,
            ]);
            
            $pdf->setPaper('letter', 'portrait');
            return $pdf->download("Packing_List_{$compra->numero_orden}.pdf");
            
        } catch (\Exception $e) {
            return response()->json([
                'error' => 'Error al generar el packing list',
                'message' => $e->getMessage(),
                'line' => $e->getLine(),
            ], 500);
        }
    }
    
    /**
     * Generar packing list para TRANSFERENCIA
     */
    public function desdeTransferencia($transferenciaId)
    {
        $transferencia = Transferencia::with([
            'sucursalOrigen',
            'sucursalDestino',
            'detalles.contenedorLpn',
            'detalles.unidadFisica.producto',
            'detalles.producto'
        ])->findOrFail($transferenciaId);
        
        $lpns = [];
        foreach ($transferencia->detalles as $detalle) {
            $lpn = $detalle->contenedorLpn;
            if ($lpn) {
                if (!isset($lpns[$lpn->id])) {
                    $lpns[$lpn->id] = [
                        'lpn' => $lpn,
                        'items' => []
                    ];
                }
                
                if ($detalle->unidad_fisica_id) {
                    $lpns[$lpn->id]['items'][] = (object) [
                        'tipo' => 'vehiculo',
                        'codigo_barras' => $detalle->unidadFisica->nro_serie_chasis,
                        'producto_nombre' => $detalle->unidadFisica->producto->nombre,
                        'color' => $detalle->unidadFisica->color_nombre,
                        'nro_motor' => $detalle->unidadFisica->nro_motor,
                        'cantidad' => 1
                    ];
                } else {
                    $lpns[$lpn->id]['items'][] = (object) [
                        'tipo' => 'producto_general',
                        'codigo_barras' => $detalle->producto->codigo_barras ?? $detalle->producto->codigo_sku,
                        'producto_nombre' => $detalle->producto->nombre,
                        'cantidad' => $detalle->cantidad
                    ];
                }
            }
        }
        
        $pdf = Pdf::loadView('pdf.packing-list-transferencia', [
            'transferencia' => $transferencia,
            'lpns' => $lpns,
            'fechaGeneracion' => now(),
        ]);
        
        $pdf->setPaper('letter', 'portrait');
        return $pdf->download("Packing_List_Transferencia_{$transferencia->codigo_transferencia}.pdf");
    }

    // public function generatePackingList($codigoLpn)
    // {
    //     $contenedor = ContenedorLpn::with(['sucursal', 'ubicacion', 'contenidos.producto', 'contenidos.unidadFisica'])
    //         ->where('codigo_lpn', $codigoLpn)
    //         ->firstOrFail();
        
    //     // Preparar los contenidos
    //     $contenidos = [];
        
    //     foreach ($contenedor->contenidos as $contenido) {
    //         $item = [
    //             'cantidad' => $contenido->cantidad ?? 1,
    //         ];
            
    //         if ($contenido->producto && $contenido->producto->es_vehiculo == 1) {
    //             $item['vin'] = $contenido->unidadFisica->nro_serie_chasis ?? 'N/A';
    //             $item['producto'] = $contenido->producto->nombre ?? 'N/A';
    //             $item['descripcion'] = $contenido->producto->descripcion ?? 'Vehículo';
    //         } else {
    //             $item['sku'] = $contenido->producto->codigo_sku ?? 'N/A';
    //             $item['producto'] = $contenido->producto->nombre ?? 'N/A';
    //             $item['descripcion'] = $contenido->producto->descripcion ?? 'Producto';
    //         }
            
    //         $contenidos[] = $item;
    //     }
        
    //     $pdf = Pdf::loadView('pdf.packingList', [
    //         'contenedor' => $contenedor,
    //         'contenidos' => $contenidos,
    //     ]);
        
    //     $pdf->setPaper('a4', 'portrait');
        
    //     return $pdf->stream("PackingList_{$contenedor->codigo_lpn}.pdf");
    // }
//     public function generatePackingList($codigoLpn)
// {
//     $contenedor = ContenedorLpn::with(['sucursal', 'ubicacion', 'contenidos.producto', 'contenidos.unidadFisica'])
//         ->where('codigo_lpn', $codigoLpn)
//         ->firstOrFail();
    
//     $contenidos = [];
    
//     foreach ($contenedor->contenidos as $contenido) {
//         $item = [
//             'cantidad' => $contenido->cantidad ?? 1,
//         ];
        
//         if ($contenido->producto && $contenido->producto->es_vehiculo == 1) {
//             $item['vin'] = $contenido->unidadFisica->nro_serie_chasis ?? 'N/A';
//             $item['producto'] = $contenido->producto->nombre ?? 'N/A';
//             $item['descripcion'] = $contenido->producto->descripcion ?? 'Vehículo';
//         } else {
//             $item['sku'] = $contenido->producto->codigo_sku ?? 'N/A';
//             $item['producto'] = $contenido->producto->nombre ?? 'N/A';
//             $item['descripcion'] = $contenido->producto->descripcion ?? 'Producto';
//         }
        
//         $contenidos[] = $item;
//     }
    
//     $pdf = Pdf::loadView('pdf.packingList', [
//         'contenedor' => $contenedor,
//         'contenidos' => $contenidos,
//     ]);
    
//     $pdf->setPaper('letter', 'portrait');
    
//     return $pdf->stream("PackingList_{$contenedor->codigo_lpn}.pdf");
// }
public function generatePackingList($codigoLpn)
    {
        $contenedor = ContenedorLpn::with(['sucursal', 'ubicacion', 'contenidos.producto', 'contenidos.unidadFisica'])
            ->where('codigo_lpn', $codigoLpn)
            ->firstOrFail();
        
        $contenidos = [];
        
        foreach ($contenedor->contenidos as $contenido) {
            $item = ['cantidad' => $contenido->cantidad ?? 1];
            
            if ($contenido->producto && $contenido->producto->es_vehiculo == 1) {
                $item['vin'] = $contenido->unidadFisica->nro_serie_chasis ?? 'N/A';
                $item['producto'] = $contenido->producto->nombre ?? 'N/A';
                $item['descripcion'] = $contenido->producto->descripcion ?? 'Vehículo';
            } else {
                $item['sku'] = $contenido->producto->codigo_sku ?? 'N/A';
                $item['producto'] = $contenido->producto->nombre ?? 'N/A';
                $item['descripcion'] = $contenido->producto->descripcion ?? 'Producto';
            }
            
            $contenidos[] = $item;
        }
        
        // Generar PDF con opciones específicas
        $pdf = Pdf::loadView('pdf.packingList', [
            'contenedor' => $contenedor,
            'contenidos' => $contenidos,
        ]);
        
        // Configuración clave para que el borde ocupe toda la página
        $pdf->setPaper('letter', 'portrait');
        $pdf->setOptions([
            'defaultFont' => 'sans-serif',
            'isHtml5ParserEnabled' => true,
            'isRemoteEnabled' => true,
        ]);
        
        return $pdf->stream("PackingList_{$contenedor->codigo_lpn}.pdf");
    }
/**
 * Descargar el PDF
 */
public function downloadPackingList($codigoLpn)
{
    $contenedor = ContenedorLpn::where('codigo_lpn', $codigoLpn)->firstOrFail();
    
    // ... mismo código que generatePackingList pero con download
    $pdf = $this->generatePackingList($codigoLpn);
    return $pdf->download("PackingList_{$contenedor->codigo_lpn}.pdf");
}

/**
 * Ver el PDF en el navegador
 */
public function streamPackingList($codigoLpn)
{
    return $this->generatePackingList($codigoLpn);
}

}