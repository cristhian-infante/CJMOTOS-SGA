<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Packing List - {{ $compra->numero_orden }}</title>
    <style>
        @page {
            size: letter;
            margin: 1cm;
        }
        
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            margin: 0;
            padding: 0;
        }
        
        .page {
            page-break-after: always;
            min-height: 90vh;
            position: relative;
            border: 1px solid #e0e0e0;
            padding: 15px;
            margin-bottom: 10px;
            border-radius: 5px;
        }
        
        .page:last-child {
            page-break-after: auto;
        }
        
        .header {
            text-align: center;
            border-bottom: 2px solid #2c7da0;
            padding-bottom: 10px;
            margin-bottom: 20px;
        }
        
        .header h1 {
            font-size: 18px;
            color: #2c7da0;
            margin: 0;
        }
        
        .header p {
            font-size: 11px;
            margin: 5px 0;
        }
        
        .barcode-container {
            text-align: center;
            margin: 20px 0;
            padding: 20px;
            background: #f8f9fa;
            border: 2px dashed #6c757d;
            border-radius: 8px;
        }
        
        .barcode-image {
            display: block;
            margin: 0 auto;
        }
        
        .barcode-text {
            font-family: 'Courier New', monospace;
            font-size: 14px;
            font-weight: bold;
            letter-spacing: 1px;
            margin-top: 10px;
            padding: 5px;
            background: white;
            border: 1px solid #ccc;
            display: inline-block;
        }
        
        .barcode-label {
            font-size: 12px;
            margin-top: 5px;
            font-family: monospace;
            color: #28a745;
            font-weight: bold;
        }
        
        .info-box {
            margin: 15px 0;
            padding: 12px;
            background: #e7f3ff;
            border-left: 4px solid #2c7da0;
            font-size: 11px;
        }
        
        .info-table {
            width: 100%;
        }
        
        .info-table td {
            padding: 4px;
        }
        
        .info-table td:first-child {
            font-weight: bold;
            width: 140px;
        }
        
        .instructions {
            margin-top: 20px;
            padding: 12px;
            background: #fff3cd;
            border: 1px solid #ffc107;
            border-radius: 5px;
            font-size: 10px;
        }
        
        .badge {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: bold;
        }
        
        .badge-vehiculo {
            background: #17a2b8;
            color: white;
        }
        
        .badge-producto {
            background: #28a745;
            color: white;
        }
        
        .badge-lpn {
            background: #fd7e14;
            color: white;
        }
        
        .footer {
            position: absolute;
            bottom: 10px;
            left: 15px;
            right: 15px;
            font-size: 8px;
            text-align: center;
            color: #999;
            border-top: 1px solid #eee;
            padding-top: 8px;
        }
        
        .page-number {
            font-size: 9px;
            text-align: center;
            margin-top: 10px;
            color: #666;
        }
        
        .cantidad-grande {
            font-size: 24px;
            font-weight: bold;
            color: #2c7da0;
        }
    </style>
</head>
<body>

@foreach($items as $index => $item)
<div class="page">
    <!-- HEADER -->
    <div class="header">
        <h1>PACKING LIST - PARA EMPAQUETADO</h1>
        <p>OC: {{ $compra->numero_orden }} | Proveedor: {{ $compra->proveedor->razon_social ?? 'N/A' }}</p>
        <p>Sucursal Destino: {{ $compra->sucursalDestino->nombre ?? $compra->sucursal_destino->nombre ?? 'No asignada' }}</p>
    </div>
    
    <!-- TIPO DE PRODUCTO -->
    <div style="margin-bottom: 10px;">
        @if($item->tipo == 'vehiculo')
            <span class="badge badge-vehiculo">🚗 VEHÍCULO - ESCANEAR VIN</span>
            @if($item->lpn_codigo)
                <span class="badge badge-lpn">📦 LPN Asignado: {{ $item->lpn_codigo }}</span>
            @endif
        @else
            <span class="badge badge-producto">📦 PRODUCTO GENERAL - ESCANEAR SKU</span>
            @if($item->cantidad > 1)
                <span class="badge" style="background: #007bff; color: white;">📊 Cantidad: {{ $item->cantidad }} unidades</span>
            @endif
        @endif
    </div>
    
    <!-- CÓDIGO DE BARRAS USANDO MILON/BARCODE -->
    <div class="barcode-container">
        {!! DNS1D::getBarcodeHTML($item->codigo_barras, 'C128', 2, 60) !!}
        <div class="barcode-text">{{ $item->codigo_barras }}</div>
        <div class="barcode-label">{{ $item->codigo_legible }}</div>
        <div style="font-size: 11px; margin-top: 10px; color: #d9534f; font-weight: bold; background: #fff; padding: 5px;">
            ⬆️ ESCANEAR ESTE CÓDIGO PARA ASOCIAR AL LPN ⬆️
        </div>
    </div>
    
    <!-- DATOS DEL PRODUCTO -->
    <div class="info-box">
        <table class="info-table">
            @if($item->tipo == 'vehiculo')
            <tr>
                <td>VIN (N° Serie/Chasis):</td>
                <td><strong style="font-size: 12px;">{{ $item->codigo_barras }}</strong></td>
            </tr>
            <tr>
                <td>N° Motor:</td>
                <td>{{ $item->nro_motor }}</td>
            </tr>
            <tr>
                <td>Producto:</td>
                <td>{{ $item->producto_nombre }}</td>
            </tr>
            <tr>
                <td>Código SKU:</td>
                <td>{{ $item->producto_sku }}</td>
            </tr>
            <tr>
                <td>Color:</td>
                <td>{{ $item->color }}</td>
            </tr>
            <tr>
                <td>Lote:</td>
                <td>{{ $item->lote }}</td>
            </tr>
            @else
            <tr>
                <td>Código SKU:</td>
                <td><strong>{{ $item->codigo_legible }}</strong></td>
            </tr>
            <tr>
                <td>Producto:</td>
                <td>{{ $item->producto_nombre }}</td>
            </tr>
            <tr>
                <td>Código de Barras:</td>
                <td>{{ $item->codigo_barras }}</td>
            </tr>
            <tr>
                <td>Lote:</td>
                <td>{{ $item->lote }}</td>
            </tr>
            <tr>
                <td>Cantidad Total:</td>
                <td><span class="cantidad-grande">{{ $item->cantidad }}</span> unidades</span></td>
            </tr>
            @if(isset($item->precio_unitario))
            <tr>
                <td>Precio Unitario:</td>
                <td>S/ {{ number_format($item->precio_unitario, 2) }}</td>
            </tr>
            @endif
            <tr>
                <td>Modo de Recepción:</td>
                <td>Escanear este código <strong>{{ $item->cantidad }}</strong> veces (una por cada unidad)</td>
            </tr>
            @endif
        </table>
    </div>
    
    <!-- INSTRUCCIONES -->
    <div class="instructions">
        <strong>📋 INSTRUCCIONES PARA EMPAQUETADO (PISTOLEO):</strong>
        <ol style="margin-left: 20px; margin-top: 8px;">
            <li>Generar un <strong>LPN vacío</strong> en el sistema (si no tiene uno asignado)</li>
            <li>Imprimir la <strong>etiqueta del LPN</strong> y <strong>pegarla en el exterior</strong> de la caja/pallet</li>
            <li>Colocar esta hoja <strong>DENTRO de la caja</strong> junto al producto</li>
            <li>Con la pistola láser: <strong>escanear primero el LPN</strong> (exterior), luego <strong>escanear este código de barras</strong> (interior)</li>
            <li>El sistema <strong>asociará automáticamente</strong> el producto a ese LPN</li>
            @if($item->tipo == 'vehiculo')
            <li>Verificar que el VIN impreso coincida con la etiqueta del vehículo</li>
            @else
                @if($item->cantidad > 1)
            <li>Escanear este mismo código <strong>{{ $item->cantidad }} veces</strong> (una por cada unidad física)</li>
                @endif
            @endif
        </ol>
        
        <div style="margin-top: 10px; padding: 8px; background: #f8d7da; border-left: 3px solid #dc3545; font-size: 9px;">
            <strong>⚠️ IMPORTANTE:</strong> No digitar nada manualmente. Todo el proceso debe hacerse con pistola láser.
        </div>
    </div>
    
    <!-- FOOTER -->
    <div class="footer">
        <div>Generado: {{ $fechaGeneracion->format('d/m/Y H:i:s') }} | Usuario: {{ auth()->user()->username ?? 'Sistema' }}</div>
        <div>CJ MOTOS SGA - Sistema de Gestión de Almacenes</div>
    </div>
    <div class="page-number">
        Hoja {{ $index + 1 }} de {{ count($items) }}
        @if($item->tipo == 'vehiculo')
            | VIN: {{ substr($item->codigo_barras, -8) }}
        @else
            | SKU: {{ $item->codigo_legible }} | Cantidad: {{ $item->cantidad }}
        @endif
    </div>
</div>
@endforeach

</body>
</html>