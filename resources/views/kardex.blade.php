<!-- resources/views/pdf/kardex.blade.php -->
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Reporte Kardex</title>
    <style>
        body {
            font-family: 'Helvetica', sans-serif;
            font-size: 10px;
            margin: 20px;
        }
        .header {
            text-align: center;
            margin-bottom: 20px;
        }
        .header h1 {
            margin: 0;
            font-size: 18px;
        }
        .header p {
            margin: 5px 0;
            color: #666;
        }
        .filters {
            background: #f5f5f5;
            padding: 8px;
            margin-bottom: 15px;
            border-radius: 4px;
            font-size: 9px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th {
            background: #e0e0e0;
            border: 1px solid #999;
            padding: 6px;
            text-align: center;
            font-weight: bold;
            font-size: 9px;
        }
        td {
            border: 1px solid #ccc;
            padding: 4px 6px;
            font-size: 9px;
        }
        .text-right {
            text-align: right;
        }
        .text-center {
            text-align: center;
        }
        .entrada {
            color: green;
            font-weight: bold;
        }
        .salida {
            color: red;
            font-weight: bold;
        }
        .footer {
            margin-top: 20px;
            text-align: center;
            font-size: 8px;
            color: #666;
        }
        .totals {
            margin-top: 15px;
            font-size: 10px;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>REPORTE KARDEX</h1>
        <p>Generado: {{ $generated_at->format('d/m/Y H:i:s') }}</p>
    </div>

    @if($productoNombre || $sucursalNombre || $filters['fecha_desde'] ?? null || $filters['fecha_hasta'] ?? null)
    <div class="filters">
        <strong>Filtros aplicados:</strong><br>
        @if($productoNombre) - Producto: {{ $productoNombre }}<br> @endif
        @if($sucursalNombre) - Sucursal: {{ $sucursalNombre }}<br> @endif
        @if($filters['fecha_desde'] ?? null) - Desde: {{ $filters['fecha_desde'] }}<br> @endif
        @if($filters['fecha_hasta'] ?? null) - Hasta: {{ $filters['fecha_hasta'] }} @endif
    </div>
    @endif

    <table>
        <thead>
            <tr>
                <th>FECHA</th>
                <th>PRODUCTO</th>
                <th>SUCURSAL</th>
                <th>TIPO</th>
                <th>LOTE/VIN</th>
                <th class="text-right">ENTRADA</th>
                <th class="text-right">SALIDA</th>
                <th class="text-right">SALDO</th>
                <th class="text-right">COSTO</th>
                <th>DOCUMENTO</th>
                <th>USUARIO</th>
            </tr>
        </thead>
        <tbody>
            @php
                $totalEntradas = 0;
                $totalSalidas = 0;
            @endphp
            @foreach($kardex as $item)
            @php
                $esEntrada = $item->cantidad > 0;
                $esSalida = $item->cantidad < 0;
                $cantidadAbs = abs($item->cantidad);
                if ($esEntrada) $totalEntradas += $cantidadAbs;
                if ($esSalida) $totalSalidas += $cantidadAbs;
            @endphp
            <tr>
                <td class="text-center">{{ $item->fecha_movimiento->format('d/m/Y H:i') }}</td>
                <td>{{ $item->producto->nombre ?? 'N/A' }}</td>
                <td>{{ $item->sucursal->nombre ?? 'N/A' }}</td>
                <td class="text-center">
                    @switch($item->tipo_movimiento)
                        @case('ENTRADA_COMPRA') Compra @break
                        @case('SALIDA_VENTA') Venta @break
                        @case('TRANSFERENCIA_ENTRADA') Transferencia + @break
                        @case('TRANSFERENCIA_SALIDA') Transferencia - @break
                        @case('AJUSTE_INVENTARIO') Ajuste @break
                        @default {{ $item->tipo_movimiento }}
                    @endswitch
                </td>
                <td>{{ $item->lote->numero_lote ?? $item->unidadFisica->nro_serie_chasis ?? '-' }}</td>
                <td class="text-right @if($esEntrada) entrada @endif">
                    {{ $esEntrada ? '+' . $cantidadAbs : '-' }}
                </td>
                <td class="text-right @if($esSalida) salida @endif">
                    {{ $esSalida ? '-' . $cantidadAbs : '-' }}
                </td>
                <td class="text-right">{{ number_format($item->stock_nuevo, 0) }}</td>
                <td class="text-right">S/ {{ number_format($item->costo_unitario ?? 0, 2) }}</td>
                <td>
                    @php
                        $docTipo = match($item->referencia_type) {
                            'App\\Models\\Compras\\Compra' => 'COMPRA',
                            'App\\Models\\Ventas\\Venta' => 'VENTA',
                            'App\\Models\\Logistica\\Transferencia' => 'TRANSFERENCIA',
                            'App\\Models\\Inventario\\AjusteStock' => 'AJUSTE',
                            default => 'SISTEMA'
                        };
                    @endphp
                    {{ $docTipo }} #{{ $item->referencia_id }}
                </td>
                <td>{{ $item->createdBy->nombres ?? 'Sistema' }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="totals">
        <strong>Resumen:</strong>
        Total Entradas: {{ number_format($totalEntradas, 0) }} unidades |
        Total Salidas: {{ number_format($totalSalidas, 0) }} unidades |
        Movimientos: {{ $kardex->count() }}
    </div>

    <div class="footer">
        Este reporte es generado automáticamente por CJ MOTOS SGA
    </div>
</body>
</html>