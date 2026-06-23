<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Guía de Remisión</title>

<style>
    body {
        font-family: Arial, Helvetica, sans-serif;
        font-size: 10px;
        margin: 0;
        padding: 5px;
        background: white;
    }

    .container {
        width: 100%;
    }

    /* ==========================
    CABECERA
    ========================== */
    .header-table {
        width: 100%;
        border-collapse: collapse;
    }

    .header-table td {
        vertical-align: top;
    }

    .logo-cell {
        width: 18%;
    }

    .company-cell {
        width: 47%;
        text-align: center;
    }

    .ruc-cell {
        width: 35%;
    }

    .logo {
        font-size: 30px;
        font-weight: bold;
        color: #2563eb;
    }

    .company-name {
        font-size: 14px;
        font-weight: bold;
        margin-bottom: 2px;
    }

    .company-info {
        font-size: 9px;
        line-height: 12px;
    }

    .ruc-box {
        border: 1px solid #8c8c8c;
        border-radius: 8px;
        padding: 8px;
        text-align: center;
    }

    .ruc-title {
        font-size: 12px;
        font-weight: bold;
        margin-bottom: 8px;
    }

    .doc-title {
        font-size: 11px;
        font-weight: bold;
        line-height: 15px;
    }

    .doc-number {
        margin-top: 8px;
        font-size: 12px;
        font-weight: bold;
    }

    /* ==========================
    DATOS
    ========================== */
    .info-table {
        width: 100%;
        margin-top: 5px;
        border-collapse: collapse;
    }

    .info-table td {
        padding: 2px;
        vertical-align: top;
    }

    .label {
        font-size: 10px;
        font-weight: bold;
    }

    .value {
        font-size: 10px;
        margin-bottom: 2px;
    }

    /* ==========================
    MOTIVO DE TRASLADO
    ========================== */
    .section-title {
        font-size: 11px;
        font-weight: bold;
        margin-top: 4px;
        margin-bottom: 2px;
    }

    .checkbox-table {
        width: 100%;
        border: 1px solid #7da97d;
        border-collapse: collapse;
    }

    .checkbox-table td {
        padding: 2px 6px;
        vertical-align: middle;
        line-height: 1;
    }

    /* Contenedor de cada checkbox-item */
    .checkbox-item {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 0;
    }

    .checkbox-item:last-child {
        margin-bottom: 0;
    }

    /* El checkbox (cuadrado) */
    .checkbox {
        font-family: 'DejaVu Sans', 'Arial', sans-serif;
        font-size: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 12px;
        height: 12px;
        flex-shrink: 0;
        line-height: 1;
    }

    /* El texto */
    .checkbox-item span:last-child {
        line-height: 1.2;
        vertical-align: middle;
    }

    .no-break {
        page-break-inside: avoid;
    }
    /* ==========================
    PRODUCTOS
    ========================== */
    .product-table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
        border: 1px solid #7d7d7d;
    }

    .product-table th {
        border: 1px solid #7d7d7d;
        padding: 3px;
        font-size: 8px;
        text-align: center;
        font-weight: bold;
        background-color: #f5f5f5;
    }

    .product-table td {
        padding: 2px;
        font-size: 8px;
        vertical-align: top;
        border-left: 1px solid #7d7d7d;
        border-right: 1px solid #7d7d7d;
        border-top: none;
        border-bottom: none;
    }

    .product-item td {
        vertical-align: top;
    }

    .product-space td {
        height: 460px;
        border-left: 1px solid #7d7d7d;
        border-right: 1px solid #7d7d7d;
        border-top: none;
        border-bottom: none;
    }

    .empty-row td {
        height: 30px;
    }

    /* ==========================
    TRANSPORTE
    ========================== */
    .transport-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 5px;
    }

    .transport-table td {
        border: 1px solid #8cb58c;
        padding: 4px;
        font-size: 9px;
    }

    /* ==========================
    OBSERVACIONES
    ========================== */
    .obs-table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 3px;
    }

    .obs-table td {
        border: 1px solid #8cb58c;
        padding: 4px;
        font-size: 9px;
    }

    /* ==========================
    FIRMA Y QR
    ========================== */
    .footer-table {
        width: 100%;
        margin-top: 10px;
        border-collapse: collapse;
    }

    .qr-box {
        width: 80px;
        height: 80px;
        border: 1px solid #999;
        text-align: center;
        line-height: 80px;
        margin: auto;
    }

    .signature-box {
        border: 1px solid #999;
        border-radius: 10px;
        height: 110px;
        padding: 8px;
        font-size: 9px;
    }

    .signature-line {
        border-top: 1px solid #999;
        margin-top: 40px;
        margin-bottom: 10px;
    }

</style>
</head>
<body>

<div class="container">

    <!-- CABECERA -->
    <table class="header-table">
        <tr>
            <td class="logo-cell">
                 @if($empresa['logo_base64'])
                    <img src="{{ $empresa['logo_base64'] }}" alt="Logo" width="80">
                @else
                    <span class="logo-text">{{ $empresa['nombre'] }}</span>
                @endif
            </td>
            <td class="company-cell">
                <div class="company-name">{{ $empresa['nombre'] }}</div>
                <div class="company-info">
                    {{ $empresa['ciudad'] }}<br>
                    Telf: {{ $empresa['telefono'] }}<br>
                    Correo: {{ $empresa['email'] }}<br>
                    Web: {{ $empresa['web'] }}
                </div>
            </td>
            <td class="ruc-cell">
                <div class="ruc-box">
                    <div class="ruc-title">R.U.C. {{ $empresa['ruc'] }}</div>
                    <div class="doc-title">GUÍA DE REMISIÓN<br>ELECTRÓNICA REMITENTE</div>
                    <div class="doc-number">N° {{ $guia->serie }} - {{ $guia->numero }}</div>
                </div>
            </td>
        </tr>
    </table>

    <!-- DATOS -->
    <table class="info-table">
        <tr>
            <td width="45%">
                <div class="label">Emisión</div>
                <div class="value">{{ \Carbon\Carbon::parse($guia->fecha_emision)->format('d/m/Y') }}</div>
                <div class="label">Destinatario</div>
                <div class="value">{{ $guia->sucursalDestino->nombre ?? 'N/A' }}</div>
                <div class="label">RUC</div>
                <div class="value">{{ $guia->sucursalDestino->ruc ?? '20567890124' }}</div>
            </td>
            <td width="55%">
                <div class="label">Inicio de traslado</div>
                <div class="value">{{ \Carbon\Carbon::parse($guia->fecha_inicio_traslado)->format('d/m/Y') }}</div>
                <div class="label">Punto de partida</div>
                <div class="value">{{ $guia->ubigeo_partida ?? '200101' }} - {{ $guia->direccion_partida }}</div>
                <div class="label">Punto de llegada</div>
                <div class="value">{{ $guia->ubigeo_llegada ?? '200101' }} - {{ $guia->direccion_llegada }}</div>
            </td>
        </tr>
    </table>

    <!-- MOTIVO DE TRASLADO -->
    <div class="no-break">

        <div class="section-title">
            Motivo de traslado
        </div>

        @php
            $motivo = $guia->motivo_traslado ?? '04';
        @endphp

        <table class="checkbox-table">
            <tr>
                <td class="checkbox-col">
                    <div class="checkbox-item">
                        <span class="checkbox">{{ $motivo == '01' ? '☑' : '☐' }}</span>
                        <span>Venta</span>
                    </div>
                </td>
                <td class="checkbox-col">
                    <div class="checkbox-item">
                        <span class="checkbox">☐</span>
                        <span>Venta sujeta a confirmación del comprador</span>
                    </div>
                </td>
                <td class="checkbox-col">
                    <div class="checkbox-item">
                        <span class="checkbox">{{ $motivo == '02' ? '☑' : '☐' }}</span>
                        <span>Compra</span>
                    </div>
                </td>
                <td class="checkbox-col">
                    <div class="checkbox-item">
                        <span class="checkbox">{{ $motivo == '04' ? '☑' : '☐' }}</span>
                        <span>Traslado entre establecimientos de la misma empresa</span>
                    </div>
                </td>
            </tr>
            <tr>
                <td class="checkbox-col">
                    <div class="checkbox-item">
                        <span class="checkbox">☐</span>
                        <span>Importación</span>
                    </div>
                </td>
                <td class="checkbox-col">
                    <div class="checkbox-item">
                        <span class="checkbox">☐</span>
                        <span>Traslado emisor itinerante CP</span>
                    </div>
                </td>
                <td class="checkbox-col">
                    <div class="checkbox-item">
                        <span class="checkbox">☐</span>
                        <span>Exportación</span>
                    </div>
                </td>
                <td class="checkbox-col">
                    <div class="checkbox-item">
                        <span class="checkbox">☐</span>
                        <span>Traslado a zona primaria</span>
                    </div>
                </td>
            </tr>
            <tr>
                <td class="checkbox-col">
                    <div class="checkbox-item">
                        <span class="checkbox">{{ $motivo == '14' ? '☑' : '☐' }}</span>
                        <span>Otros</span>
                    </div>
                </td>
                <td class="checkbox-col"></td>
                <td class="checkbox-col"></td>
                <td class="checkbox-col"></td>
            </tr>
        </table>
    </div>

    <!-- DATOS DEL BIEN TRANSPORTADO -->
    <div class="section-title">Datos del bien transportado</div>

    <table class="product-table">
        <thead>
            <tr>
                <th width="5%">N°</th>
                <th width="9%">CÓDIGO</th>
                <th width="63%">DESCRIPCIÓN</th>
                <th width="10%">CANTIDAD</th>
                <th width="13%">UNIDAD DE MEDIDA</th>
            </tr>
        </thead>
        <tbody>
            @php
                $detalles = $guia->transferencia->detalleTransferencia ?? collect();
                $maxRows = 12;
            @endphp

            @foreach($detalles as $index => $detalle)
            <tr class="product-item">
                <td align="center">{{ $index + 1 }}</td>
                <td>{{ $detalle->producto->codigo_sku ?? 'N/A' }}</td>
                <td>
                    {{ $detalle->producto->nombre ?? 'Producto' }}
                    @if($detalle->unidadFisica && $detalle->unidadFisica->nro_serie_chasis)
                        VIN: {{ $detalle->unidadFisica->nro_serie_chasis }}
                    @endif
                </td>
                <td align="center">{{ $detalle->cantidad }}</td>
                <td align="center">UNIDAD</td>
            </tr>
            @endforeach

            @for($i = $detalles->count(); $i < $maxRows; $i++)
            <tr class="empty-row">
                <td>&nbsp;</td><td></td><td></td><td></td><td></td>
            </tr>
            @endfor
        </tbody>
    </table>

    <!-- UNIDAD DE TRANSPORTE -->
    <div class="section-title">UNIDAD DE TRANSPORTE Y CONDUCTOR</div>

    <table class="transport-table">
        <tr>
            <td width="15%">
                <strong>Placa del vehículo</strong><br>
                {{ $guia->vehiculo_placa ?? '_______________' }}
            </td>
            <td width="15%">
                <strong>DNI del Conductor</strong><br>
                {{ $guia->conductor_dni ?? '_______________' }}
            </td>
            <td width="30%"></td>
            <td width="20%">
                <strong>Modalidad de transporte</strong><br>
                {{ $guia->modalidad_transporte == '01' ? 'PÚBLICO' : 'PRIVADO' }}
            </td>
            <td width="20%">
                <strong>Peso Total Aprox. (KG)</strong><br>
                {{ number_format($pesoTotal, 0, ',', '.') }}
            </td>
        </tr>
    </table>

    <!-- OBSERVACIONES -->
    <table class="obs-table">
        <tr>
            <td>
                <strong>Observaciones</strong><br>
                {{ $guia->descripcion_sustento ?? 'NINGUNA' }}
                <br><br>
                <strong>Doc. Referencia:</strong> Transferencia: {{ $guia->transferencia->codigo_transferencia ?? 'N/A' }}
            </td>
        </tr>
    </table>

    <!-- FIRMA Y QR -->
    <table class="footer-table">
        <tr>
            <td width="65%">
                <div class="signature-box">
                    <div class="signature-line"></div>
                    <br><br>
                    Conformidad del cliente :<br>
                    Nombre :<br>
                    DNI :
                </div>
            </td>
        </tr>
    </table>

</div>
</body>
</html>