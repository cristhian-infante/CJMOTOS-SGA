<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Packing List</title>
    <style>
        @page {
            margin: 0;
            size: letter;
        }
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        html, body {
            margin: 0;
            padding: 0;
            height: 100%;
        }
        
        /* MARCO QUE OCUPA TODA LA HOJA */
        .page-border {
            border: 2px solid black;
            position: absolute;
            top: 15px;
            left: 15px;
            right: 15px;
            bottom: 15px;
            padding: 15px;
        }
        
        .main-title {
            font-size: 18pt;
            font-weight: bold;
            text-align: center;
            margin-bottom: 20px;
            text-transform: uppercase;
            text-decoration: underline;
        }
        
        .info-table {
            width: 100%;
            margin-bottom: 20px;
        }
        
        .info-table td {
            vertical-align: top;
            padding: 5px 0;
        }
        
        .info-left {
            width: 70%;
        }
        
        .info-right {
            width: 30%;
            text-align: center;
        }
        
        .info-left p {
            margin: 3px 0;
            font-size: 10pt;
        }
        
        .info-left strong {
            font-weight: bold;
        }
        
        .info-right svg {
            max-width: 160px;
            width: 100%;
            height: auto;
        }
        
        .separator {
            border-top: 1px solid #000;
            margin: 12px 0;
        }
        
        .contenido-title {
            font-size: 12pt;
            font-weight: bold;
            margin: 12px 0 10px 0;
            background: #f0f0f0;
            padding: 5px;
        }
        
        .items-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }
        
        .items-table th,
        .items-table td {
            border: 1px solid #000;
            padding: 6px;
            text-align: left;
            font-size: 9pt;
        }
        
        .items-table th {
            background: #f5f5f5;
            font-weight: bold;
        }
        
        .items-table th:last-child,
        .items-table td:last-child {
            text-align: center;
        }
        
        .items-table th:nth-child(1),
        .items-table td:nth-child(1) {
            width: 45%;
        }
        
        .items-table th:nth-child(2),
        .items-table td:nth-child(2) {
            width: 40%;
        }
        
        .items-table th:nth-child(3),
        .items-table td:nth-child(3) {
            width: 15%;
        }
        
        .items-table td:first-child {
            word-break: break-all;
        }
        
        /* FOOTER ABSOLUTO AL PIE */
        .footer {
            text-align: center;
            font-size: 8pt;
            color: #555;
            border-top: 1px solid #ccc;
            padding-top: 8px;
            position: absolute;
            bottom: 15px;
            left: 15px;
            right: 15px;
        }
    </style>
</head>
<body>

<div class="page-border">
    
    <div class="main-title">PACKING LIST</div>
    
    <table class="info-table">
        <tr>
            <td class="info-left">
                <p><strong>CÓDIGO LPN:</strong> {{ $contenedor->codigo_lpn }}</p>
                <p><strong>SUCURSAL:</strong> {{ $contenedor->sucursal->nombre ?? 'N/A' }}</p>
                <p><strong>FECHA:</strong> {{ now()->format('d/m/Y H:i:s') }}</p>
            </td>
            <td class="info-right">
                {!! DNS1D::getBarcodeHTML($contenedor->codigo_lpn, 'C128', 1.2, 40) !!}
                <div style="font-size: 8pt; margin-top: 5px;">{{ $contenedor->codigo_lpn }}</div>
            </td>
        </tr>
    </table>
    
    <div class="separator"></div>
    
    <div class="contenido-title">CONTENIDO</div>
    
    <table class="items-table">
        <thead>
            <tr>
                <th>SKU / VIN</th>
                <th>PRODUCTO</th>
                <th>CANT</th>
            </tr>
        </thead>
        <tbody>
            @forelse($contenidos as $item)
            <tr>
                <td>{{ $item['sku'] ?? $item['vin'] ?? '-' }}</td>
                <td>{{ $item['producto'] ?? '-' }}</td>
                <td style="text-align: center">{{ $item['cantidad'] }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="3" style="text-align: center">Sin contenido</td>
            </tr>
            @endforelse
        </tbody>
    </table>
    
</div>

<!-- FOOTER FUERA DEL MARCO, ABSOLUTO EN LA HOJA -->
<div class="footer">
    {{ env('APP_NAME') }} - {{ env('APP_VERSION') }}<br>
    Documento generado electrónicamente<br><br><br>
</div>

</body>
</html>