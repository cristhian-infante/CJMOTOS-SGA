<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Compras\Compra;


class ComprasTableSeeder extends Seeder
{
    public function run(): void
    {
        $compras = [
                    // Compra 1 - Importación Honda XR150 (20 unidades)
                    [
                        'numero_orden' => 'OC-2026-01-01',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 2,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'FOB',
                        'lugar_incoterm' => 'Shanghai, China',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00001',  // ← AGREGADO
                        'nro_bl' => 'BL-HONDA-001',  // ← AGREGADO
                        'moneda' => 'USD',
                        'tipo_cambio' => 3.50,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 190000.00 * 0.13,
                        'gastos_envio' => 10000.00,
                        'seguro' => 1500.00,  // ← AGREGADO
                        'gastos_aduana' => 2000.00,  // ← AGREGADO
                        'total' => 190000.00,
                        'fecha_compra' => '2026-01-15 10:00:00',
                        'fecha_llegada_estimada' => '2026-02-28 00:00:00',
                        'fecha_llegada_real' => '2026-02-25 14:30:00',
                        'metodo_pago_id' => 2,
                        'observaciones' => 'Importación de motos Honda XR150 para stock inicial',  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    // Compra 2 - Importación Honda XR150 (25 unidades)
                    [
                        'numero_orden' => 'OC-2026-01-02',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 2,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'FOB',
                        'lugar_incoterm' => 'Shanghai, China',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00002',  // ← AGREGADO
                        'nro_bl' => 'BL-HONDA-002',  // ← AGREGADO
                        'moneda' => 'USD',
                        'tipo_cambio' => 3.50,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 232000 * 0.13,
                        'gastos_envio' => 10000.00,
                        'seguro' => 1800.00,  // ← AGREGADO
                        'gastos_aduana' => 2200.00,  // ← AGREGADO
                        'total' => 232000,
                        'fecha_compra' => '2026-03-01 10:00:00',
                        'fecha_llegada_estimada' => '2026-04-15 00:00:00',
                        'fecha_llegada_real' => '2026-04-12 10:00:00',
                        'metodo_pago_id' => 2,
                        'observaciones' => null,  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    // Compra 3 - Importación Yamaha MT15 (25 unidades)
                    [
                        'numero_orden' => 'OC-2026-01-03',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 2,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'FOB',
                        'lugar_incoterm' => 'Bangkok, Tailandia',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00003',  // ← AGREGADO
                        'nro_bl' => 'BL-YAMAHA-001',  // ← AGREGADO
                        'moneda' => 'USD',
                        'tipo_cambio' => 3.50,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 245000.00 * 0.13,
                        'gastos_envio' => 10000.00,
                        'seguro' => 1900.00,  // ← AGREGADO
                        'gastos_aduana' => 2300.00,  // ← AGREGADO
                        'total' => 245000.00,
                        'fecha_compra' => '2026-02-10 11:00:00',
                        'fecha_llegada_estimada' => '2026-03-25 00:00:00',
                        'fecha_llegada_real' => '2026-03-20 10:15:00',
                        'metodo_pago_id' => 2,
                        'observaciones' => null,  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    // Compra 4 - Importación Yamaha MT15 (18 unidades)
                    [
                        'numero_orden' => 'OC-2026-01-04',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 2,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'FOB',
                        'lugar_incoterm' => 'Bangkok, Tailandia',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00004',  // ← AGREGADO
                        'nro_bl' => 'BL-YAMAHA-002',  // ← AGREGADO
                        'moneda' => 'USD',
                        'tipo_cambio' => 3.50,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 162000.00 * 0.13,
                        'gastos_envio' => 10000.00,
                        'seguro' => 1400.00,  // ← AGREGADO
                        'gastos_aduana' => 1800.00,  // ← AGREGADO
                        'total' => 162000.00,
                        'fecha_compra' => '2026-03-01 11:00:00',
                        'fecha_llegada_estimada' => '2026-04-15 00:00:00',
                        'fecha_llegada_real' => '2026-04-12 10:15:00',
                        'metodo_pago_id' => 2,
                        'observaciones' => null,  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    // Compra 5 - Compra de Aceite Motul (200 unidades)
                    [
                        'numero_orden' => 'OC-2026-01-05',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 1,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'FOB',
                        'lugar_incoterm' => 'Houston, USA',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00005',  // ← AGREGADO
                        'nro_bl' => 'BL-MOTUL-001',  // ← AGREGADO
                        'moneda' => 'USD',
                        'tipo_cambio' => 1,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 5000.00 * 0.12,
                        'gastos_envio' => 0,
                        'seguro' => 0,  // ← AGREGADO
                        'gastos_aduana' => 150.00,  // ← AGREGADO
                        'total' => 5000.00,
                        'fecha_compra' => '2026-03-05 09:30:00',
                        'fecha_llegada_estimada' => '2026-03-07 00:00:00',
                        'fecha_llegada_real' => '2026-03-06 16:00:00',
                        'metodo_pago_id' => 1,
                        'observaciones' => 'Compra de aceite Motul para mantenimiento',  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    // Compra 6 - Compra de Aceite Motul (150 unidades)
                    [
                        'numero_orden' => 'OC-2026-01-06',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 1,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'FOB',
                        'lugar_incoterm' => 'Houston, USA',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00006',  // ← AGREGADO
                        'nro_bl' => 'BL-MOTUL-002',  // ← AGREGADO
                        'moneda' => 'USD',
                        'tipo_cambio' => 1,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 3750.00 * 0.12,
                        'gastos_envio' => 0,
                        'seguro' => 0,  // ← AGREGADO
                        'gastos_aduana' => 120.00,  // ← AGREGADO
                        'total' => 3750.00,
                        'fecha_compra' => '2026-03-10 09:30:00',
                        'fecha_llegada_estimada' => '2026-03-12 00:00:00',
                        'fecha_llegada_real' => '2026-03-11 16:00:00',
                        'metodo_pago_id' => 1,
                        'observaciones' => null,  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    // Compra 7 - Compra de Baterías Yuasa (100 unidades)
                    [
                        'numero_orden' => 'OC-2026-01-07',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 1,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'FOB',
                        'lugar_incoterm' => 'Osaka, Japón',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00007',  // ← AGREGADO
                        'nro_bl' => 'BL-YUASA-001',  // ← AGREGADO
                        'moneda' => 'USD',
                        'tipo_cambio' => 1,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 8000.00 * 0.12,
                        'gastos_envio' => 0,
                        'seguro' => 0,  // ← AGREGADO
                        'gastos_aduana' => 200.00,  // ← AGREGADO
                        'total' => 8000.00,
                        'fecha_compra' => '2026-03-10 14:00:00',
                        'fecha_llegada_estimada' => '2026-03-12 00:00:00',
                        'fecha_llegada_real' => '2026-03-11 11:00:00',
                        'metodo_pago_id' => 1,
                        'observaciones' => null,  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    // Compra 8 - Compra de Baterías Yuasa (50 unidades)
                    [
                        'numero_orden' => 'OC-2026-01-08',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 1,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'FOB',
                        'lugar_incoterm' => 'Osaka, Japón',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00008',  // ← AGREGADO
                        'nro_bl' => 'BL-YUASA-002',  // ← AGREGADO
                        'moneda' => 'USD',
                        'tipo_cambio' => 1,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 3750.00 * 0.12,
                        'gastos_envio' => 0,
                        'seguro' => 0,  // ← AGREGADO
                        'gastos_aduana' => 100.00,  // ← AGREGADO
                        'total' => 3750.00,
                        'fecha_compra' => '2026-03-10 14:00:00',
                        'fecha_llegada_estimada' => '2026-03-12 00:00:00',
                        'fecha_llegada_real' => '2026-03-11 16:00:00',
                        'metodo_pago_id' => 1,
                        'observaciones' => null,  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    // Compra 9 - Compra de Filtros de Aire (100 unidades) - CORREGIDO
                    [
                        'numero_orden' => 'OC-2026-01-09',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 1,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'FOB',
                        'lugar_incoterm' => 'Miami, USA',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00009',  // ← AGREGADO
                        'nro_bl' => 'BL-FILTROS-001',  // ← AGREGADO
                        'moneda' => 'USD',  // ← CORREGIDO (era '   GTQ')
                        'tipo_cambio' => 1,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 500.00 * 0.12,
                        'gastos_envio' => 0,
                        'seguro' => 0,  // ← AGREGADO
                        'gastos_aduana' => 50.00,  // ← AGREGADO
                        'total' => 500.00,
                        'fecha_compra' => '2026-03-10 10:00:00',
                        'fecha_llegada_estimada' => '2026-03-17 00:00:00',
                        'fecha_llegada_real' => '2026-03-16 09:00:00',
                        'metodo_pago_id' => 1,
                        'observaciones' => 'Filtros de aire para mantenimiento preventivo',  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                    // Compra 10 - Importación KTM Duke 250 (18 unidades)
                    [
                        'numero_orden' => 'OC-2026-01-10',
                        'tipo_compra' => 'internacional',
                        'proveedor_id' => 2,
                        'sucursal_destino_id' => 1,
                        'incoterm' => 'CIF',
                        'lugar_incoterm' => 'Mumbai, India',  // ← AGREGADO
                        'nro_dua' => 'DUA-2026-00010',  // ← AGREGADO
                        'nro_bl' => 'BL-KTM-001',  // ← AGREGADO
                        'moneda' => 'USD',
                        'tipo_cambio' => 3.50,
                        'estado' => 'recibido',
                        'estado_pago' => 'pagado',
                        'impuestos' => 27780.00,
                        'gastos_envio' => 5000.00,
                        'seguro' => 2500.00,  // ← AGREGADO
                        'gastos_aduana' => 3000.00,  // ← AGREGADO
                        'total' => 248780.00,
                        'fecha_compra' => '2026-03-20 09:00:00',
                        'fecha_llegada_estimada' => '2026-04-30 00:00:00',
                        'fecha_llegada_real' => '2026-04-28 14:00:00',
                        'metodo_pago_id' => 2,
                        'observaciones' => 'Importación premium - Incluye garantía extendida',  // ← AGREGADO
                        'motivo_cancelacion_id' => null,
                        'created_by' => 1,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ],
                ];

        foreach ($compras as $compra) {
            Compra::updateOrCreate(
                ['numero_orden' => $compra['numero_orden']],
                $compra
            );
        }
    }
}
