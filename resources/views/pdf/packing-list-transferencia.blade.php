<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Packing List - {{ $transferencia->codigo_transferencia }}</title>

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

        body {
            font-family: DejaVu Sans, Arial, sans-serif;
            font-size: 10pt;
        }

        .page-border {
            border: 2px solid #000;
            position: absolute;
            top: 15px;
            left: 15px;
            right: 15px;
            bottom: 15px;
            padding: 15px;
        }

        .main-title {
            text-align: center;
            font-size: 18pt;
            font-weight: bold;
            text-transform: uppercase;
            text-decoration: underline;
            margin-bottom: 20px;
        }

        .info-table {
            width: 100%;
            margin-bottom: 15px;
        }

        .info-table td {
            vertical-align: top;
        }

        .info-left {
            width: 70%;
        }

        .info-right {
            width: 30%;
            text-align: center;
        }

        .info-left p {
            margin: 4px 0;
            font-size: 10pt;
        }

        .separator {
            border-top: 1px solid #000;
            margin: 12px 0;
        }

        .section-title {
            font-size: 11pt;
            font-weight: bold;
            background: #f2f2f2;
            padding: 6px;
            margin-bottom: 8px;
        }

        .detail-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }

        .detail-table td {
            border: 1px solid #000;
            padding: 6px;
            font-size: 9pt;
        }

        .label {
            background: #f5f5f5;
            font-weight: bold;
            width: 20%;
        }

        /* Tabla para productos generales (agrupados) */
        .general-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }

        .general-table th,
        .general-table td {
            border: 1px solid #000;
            padding: 6px;
            font-size: 9pt;
        }

        .general-table th {
            background: #f5f5f5;
            text-align: center;
            font-weight: bold;
        }

        .general-table td:last-child {
            text-align: center;
        }

        /* Tabla para vehículos (con detalles individuales) */
        .vehiculo-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }

        .vehiculo-table th,
        .vehiculo-table td {
            border: 1px solid #000;
            padding: 5px;
            font-size: 8pt;
        }

        .vehiculo-table th {
            background: #f5f5f5;
            text-align: center;
            font-weight: bold;
        }

        .center {
            text-align: center;
        }

        .vin {
            font-family: monospace;
            font-size: 8pt;
        }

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

        .sub-section-title {
            font-size: 10pt;
            font-weight: bold;
            margin: 10px 0 5px 0;
        }
    </style>
</head>
<body>

<div class="page-border">

    <div class="main-title">PACKING LIST</div>

    <table class="info-table">
        <tr>
            <td class="info-left">
                <p><strong>TRANSFERENCIA:</strong> {{ $transferencia->codigo_transferencia }}</p>
                <p><strong>LPN:</strong> {{ $items[0]['lpn'] ?? 'SIN LPN ASIGNADO' }}</p>
                <p><strong>FECHA:</strong> {{ now()->format('d/m/Y H:i:s') }}</p>
                <p><strong>ESTADO:</strong> {{ strtoupper($transferencia->estado) }}</p>
            </td>
            <td class="info-right">
                @if(!empty($items) && $items[0]['lpn'] !== 'N/A')
                    {!! DNS1D::getBarcodeHTML($items[0]['lpn'], 'C128', 1.2, 40) !!}
                    <div style="font-size:8pt;margin-top:5px;">{{ $items[0]['lpn'] }}</div>
                @endif
            </td>
        </tr>
    </table>

    <div class="separator"></div>

    <div class="section-title">DATOS DE LA TRANSFERENCIA</div>

    <table class="detail-table">
        <tr>
            <td class="label">Sucursal Origen</td>
            <td>{{ $transferencia->sucursalConStock->nombre ?? 'N/A' }}</td>
            <td class="label">Sucursal Destino</td>
            <td>{{ $transferencia->sucursalSinStock->nombre ?? 'N/A' }}</td>
        </tr>
        <tr>
            <td class="label">Ciudad Origen</td>
            <td>{{ $transferencia->sucursalConStock->ciudad ?? 'N/A' }}</td>
            <td class="label">Ciudad Destino</td>
            <td>{{ $transferencia->sucursalSinStock->ciudad ?? 'N/A' }}</td>
        </tr>
        <tr>
            <td class="label">Motivo</td>
            <td colspan="3">{{ strtoupper($transferencia->motivo) }}</td>
        </tr>
    </table>

    <div class="section-title">CONTENIDO</div>

    @php
        // Separar productos generales de vehículos
        $productosGenerales = [];
        $vehiculos = [];

        foreach ($items as $item) {
            if ($item['chasis'] === 'Producto general') {
                $key = $item['sku'];
                if (!isset($productosGenerales[$key])) {
                    $productosGenerales[$key] = [
                        'sku' => $item['sku'],
                        'producto' => $item['producto'],
                        'cantidad' => 0,
                        'lote' => $item['lote']
                    ];
                }
                $productosGenerales[$key]['cantidad']++;
            } else {
                $vehiculos[] = $item;
            }
        }
    @endphp

    <!-- Productos Generales (agrupados) -->
    @if(count($productosGenerales) > 0)
        <div class="sub-section-title">Productos Generales</div>
        <table class="general-table">
            <thead>
                <tr>
                    <th width="20%">SKU</th>
                    <th width="50%">PRODUCTO</th>
                    <th width="15%">LOTE</th>
                    <th width="15%">CANTIDAD</th>
                </tr>
            </thead>
            <tbody>
                @foreach($productosGenerales as $item)
                <tr>
                    <td class="center">{{ $item['sku'] }}</td>
                    <td>{{ $item['producto'] }}</td>
                    <td class="center">{{ $item['lote'] !== 'N/A' ? $item['lote'] : '-' }}</td>
                    <td class="center"><strong>{{ $item['cantidad'] }}</strong></td>
                </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    <!-- Vehículos (con detalles individuales) -->
    @if(count($vehiculos) > 0)
        <div class="sub-section-title">Vehículos</div>
        <table class="vehiculo-table">
            <thead>
                <tr>
                    <th width="5%">#</th>
                    <th width="12%">SKU</th>
                    <th width="20%">PRODUCTO</th>
                    <th width="15%">LOTE</th>
                    <th width="25%">CHASIS / VIN</th>
                    <th width="13%">MOTOR</th>
                    <th width="10%">COLOR</th>
                    <th width="10%">CANTIDAD</th>
                </tr>
            </thead>
            <tbody>
                @foreach($vehiculos as $index => $item)
                <tr>
                    <td class="center">{{ $index + 1 }}</td>
                    <td class="center">{{ $item['sku'] }}</td>
                    <td>{{ $item['producto'] }}</td>
                    <td class="center">{{ $item['lote'] !== 'N/A' ? $item['lote'] : '-' }}</td>
                    <td class="vin">{{ $item['chasis'] }}</td>
                    <td class="center">{{ $item['motor'] }}</td>
                    <td class="center">{{ $item['color'] }}</td>
                    <td class="center">1</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    @if(count($items) === 0)
        <div class="center" style="padding: 20px;">No hay productos registrados</div>
    @endif

</div>

<div class="footer">
    {{ env('APP_NAME', 'CJ MOTOS SGA') }} - Documento generado electrónicamente<br>
    Fecha: {{ now()->format('d/m/Y H:i:s') }}
</div>

</body>
</html>