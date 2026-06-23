<?php

namespace App\Http\Controllers\Ventas;

use App\Http\Controllers\Controller;
use App\Services\SunatSimulator;
use App\Models\Compras\GuiasRemision;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf as DomPDF;

class GuiaRemisionController extends Controller
{
    public function index()
    {
        $guias_remision = GuiasRemision::with([
            'transferencia',
            'transferencia:id,codigo_transferencia',
            'transferencia.detalleTransferencia.producto',
            'transferencia.detalleTransferencia.lote',
            'transferencia.detalleTransferencia.unidadFisica',
            'sucursalDestino:id,nombre,ruc',
            'creado_por:id,nombres,apellidos'
        ])->latest()->get();
        
        return Inertia::render('plataforma/operaciones/guias-remision/index', compact('guias_remision'));
    }

    public function enviarSunat(GuiasRemision $guia, SunatSimulator $simulator)
    {
        $resultado = $simulator->enviarGuia($guia);

        if ($resultado['success']) {
            return redirect()->back()->with('success', $resultado['message']);
        } else {
            return redirect()->back()->with('error', $resultado['message']);
        }
    }

    /**
     * Generar PDF usando DOMPDF con contador de páginas
     */
    public function imprimir(GuiasRemision $guia)
    {
        $guia->load([
            'transferencia.detalleTransferencia.producto.especificaciones', 
            'transferencia.detalleTransferencia.producto',
            'transferencia.detalleTransferencia.lote',
            'transferencia.detalleTransferencia.unidadFisica',
            'sucursalDestino',
            'creado_por'
        ]);
        
        // Calcular peso total
        $pesoTotal = 0;
        foreach ($guia->transferencia->detalleTransferencia as $detalle) {
            $especificacion = $detalle->producto->especificaciones ?? null;
            if ($especificacion && $especificacion->peso_seco_kg) {
                $pesoTotal += $especificacion->peso_seco_kg * $detalle->cantidad;
            }
        }

        // Datos de la empresa desde variables de entorno
        $empresa = [
            'nombre' => env('VITE_APP_NAME', 'CJ MOTOS'),
            'slogan' => env('VITE_APP_SLOGAN', 'Logística y Distribución Automotriz'),
            'direccion' => env('VITE_APP_ADDRESS', 'Av. Javier Prado Este 1840'),
            'ciudad' => env('VITE_APP_CITY', 'San Borja, Lima, Perú'),
            'telefono' => env('VITE_APP_PHONE', '(01) 2345678'),
            'ruc' => env('VITE_APP_RUC', '20521394183'),
            'email' => env('VITE_APP_EMAIL', 'contacto@cjmotos.com'),
            'web' => env('VITE_APP_WEB', 'www.cjmotos.com'),
            'logo_base64' => $this->imagenABase64(env('VITE_APP_LOGO', 'storage/images/sistema/ico.png')),
        ];
        
        $pdf = DomPDF::loadView('pdf.guia-remision', compact('guia', 'empresa', 'pesoTotal'));
        $pdf->setPaper('A4', 'portrait');
        
        $pdf->setOptions([
            'defaultFont' => 'sans-serif',
            'isHtml5ParserEnabled' => true,
            'isRemoteEnabled' => true,
        ]);
        
        // Renderizar el PDF
        $pdf->render();
        
        // Agregar numeración de páginas
        $canvas = $pdf->getCanvas();
        $canvas->page_text(
            520, 810,
            "Página {PAGE_NUM} de {PAGE_COUNT}",
            null, 8,
            [0, 0, 0]
        );
        
        // Si se solicita impresión automática
        if (request()->has('print')) {
            // Guardar PDF temporalmente
            $filename = "guia-remision-{$guia->serie}-{$guia->numero}.pdf";
            $tempPath = storage_path("app/public/temp/{$filename}");
            
            // Crear directorio si no existe
            if (!file_exists(storage_path('app/public/temp'))) {
                mkdir(storage_path('app/public/temp'), 0777, true);
            }
            
            // Guardar PDF temporal
            file_put_contents($tempPath, $pdf->output());
            
            // URL pública del PDF
            $pdfUrl = asset("storage/temp/{$filename}");
            
            // HTML con JavaScript para imprimir
            $html = '<!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Imprimir Guía de Remisión</title>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        font-family: Arial, sans-serif;
                    }
                    .loading {
                        text-align: center;
                        padding: 50px;
                        font-size: 14px;
                        color: #666;
                    }
                    iframe {
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        border: none;
                    }
                </style>
            </head>
            <body>
                <div class="loading">Cargando documento, preparando impresión...</div>
                <iframe id="pdfFrame" src="' . $pdfUrl . '"></iframe>
                <script>
                    var frame = document.getElementById("pdfFrame");
                    var loading = document.querySelector(".loading");
                    
                    frame.onload = function() {
                        setTimeout(function() {
                            loading.style.display = "none";
                            if (frame.contentWindow) {
                                frame.contentWindow.print();
                            }
                        }, 1000);
                    };
                </script>
            </body>
            </html>';
            
            return response($html)->header('Content-Type', 'text/html');
        }
        
        return $pdf->download("guia-remision-{$guia->serie}-{$guia->numero}.pdf");
    }

    /**
     * Visualizar PDF en el navegador (CORREGIDO: también con pesoTotal)
     */
    public function visualizar(GuiasRemision $guia)
    {
        // Cargar relaciones (CORREGIDO: especificacion en singular)
        $guia->load([
            'transferencia.detalleTransferencia.producto.especificaciones',
            'transferencia.detalleTransferencia.producto',
            'transferencia.detalleTransferencia.lote',
            'transferencia.detalleTransferencia.unidadFisica',
            'sucursalDestino',
            'creado_por'
        ]);
        
        // Calcular peso total
        $pesoTotal = 0;
        foreach ($guia->transferencia->detalleTransferencia as $detalle) {
            $especificacion = $detalle->producto->especificaciones ?? null;
            if ($especificacion && $especificacion->peso_seco_kg) {
                $pesoTotal += $especificacion->peso_seco_kg * $detalle->cantidad;
            }
        }
        
        // Datos de la empresa desde variables de entorno
        $empresa = [
            'nombre' => env('VITE_APP_NAME', 'CJ MOTOS'),
            'slogan' => env('VITE_APP_SLOGAN', 'Logística y Distribución Automotriz'),
            'direccion' => env('VITE_APP_ADDRESS', 'Av. Javier Prado Este 1840'),
            'ciudad' => env('VITE_APP_CITY', 'San Borja, Lima, Perú'),
            'telefono' => env('VITE_APP_PHONE', '(01) 2345678'),
            'ruc' => env('VITE_APP_RUC', '20521394183'),
            'email' => env('VITE_APP_EMAIL', 'contacto@cjmotos.com'),
            'web' => env('VITE_APP_WEB', 'www.cjmotos.com'),
            'logo_base64' => $this->imagenABase64(env('VITE_APP_LOGO', 'storage/images/sistema/ico.png')),
        ];
        
        $pdf = DomPDF::loadView('pdf.guia-remision', compact('guia', 'empresa', 'pesoTotal'));
        $pdf->setPaper('A4', 'portrait');
        
        $pdf->setOptions([
            'defaultFont' => 'sans-serif',
            'isHtml5ParserEnabled' => true,
            'isRemoteEnabled' => true,
        ]);
        
        // Renderizar el PDF
        $pdf->render();
        
        // Agregar numeración de páginas
        $canvas = $pdf->getCanvas();
        $canvas->page_text(
            520, 810,
            "Página {PAGE_NUM} de {PAGE_COUNT}",
            null, 8,
            [0, 0, 0]
        );
        
        return $pdf->stream("guia-remision-{$guia->serie}-{$guia->numero}.pdf");
    }

    private function imagenABase64($ruta)
    {
        $path = public_path($ruta);
        if (file_exists($path)) {
            $tipo = pathinfo($path, PATHINFO_EXTENSION);
            $data = file_get_contents($path);
            return 'data:image/' . $tipo . ';base64,' . base64_encode($data);
        }
        return null;
    }
}