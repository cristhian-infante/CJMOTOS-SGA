<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Inventario\Lote;

class LotesTableSeeder extends Seeder
{
    public function run(): void
    {
        $lotes = [
            // ========== Honda XR150 ==========
            [
                'producto_id' => 4,
                'compra_id' => 1,
                'numero_lote' => 'LOTE-HONDA-001',
                'precio_compra_unitario' => 9500.00,
                'precio_venta_publico' => 15000.00,
                'precio_mayorista' => 14500.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-01-15',
                'fecha_vencimiento' => '2026-01-15',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'producto_id' => 4,
                'compra_id' => 2,
                'numero_lote' => 'LOTE-HONDA-002',
                'precio_compra_unitario' => 9280.00,
                'precio_venta_publico' => 14800.00,
                'precio_mayorista' => 14200.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-01-15',
                'fecha_vencimiento' => '2026-01-15',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // ========== Yamaha MT15 ==========
            [
                'producto_id' => 5,
                'compra_id' => 3,
                'numero_lote' => 'LOTE-YAMAHA-001',
                'precio_compra_unitario' => 9800.00,
                'precio_venta_publico' => 15200.00,
                'precio_mayorista' => 14700.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-02-10',
                'fecha_vencimiento' => '2027-02-10',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'producto_id' => 5,
                'compra_id' => 4,
                'numero_lote' => 'LOTE-YAMAHA-002',
                'precio_compra_unitario' => 9000.00,
                'precio_venta_publico' => 14000.00,
                'precio_mayorista' => 13500.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-02-10',
                'fecha_vencimiento' => '2027-02-10',
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // ========== Aceite Motul ==========
            [
                'producto_id' => 1,
                'compra_id' => 5,
                'numero_lote' => 'LOTE-MOTUL-001',
                'precio_compra_unitario' => 25.00,
                'precio_venta_publico' => 35.00,
                'precio_mayorista' => 30.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-03-01',
                'fecha_vencimiento' => null,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'producto_id' => 1,
                'compra_id' => 6,
                'numero_lote' => 'LOTE-MOTUL-002',
                'precio_compra_unitario' => 25.00,
                'precio_venta_publico' => 35.00,
                'precio_mayorista' => 30.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-03-01',
                'fecha_vencimiento' => null,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // ========== Baterías Yuasa ==========
            [
                'producto_id' => 2,
                'compra_id' => 7,
                'numero_lote' => 'LOTE-YUASA-001',
                'precio_compra_unitario' => 80.00,
                'precio_venta_publico' => 110.00,
                'precio_mayorista' => 100.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-01-10',
                'fecha_vencimiento' => null,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'producto_id' => 2,
                'compra_id' => 8,
                'numero_lote' => 'LOTE-YUASA-002',
                'precio_compra_unitario' => 75.00,
                'precio_venta_publico' => 120.00,
                'precio_mayorista' => 110.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-01-10',
                'fecha_vencimiento' => null,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // ========== Filtros de Aire ==========
            [
                'producto_id' => 3,
                'compra_id' => 9,
                'numero_lote' => 'LOTE-FILTRO-001',
                'precio_compra_unitario' => 5.00,
                'precio_venta_publico' => 10.00,
                'precio_mayorista' => 9.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-04-20',
                'fecha_vencimiento' => null,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // ========== Importación KTM Duke 250 ==========
            [
                'producto_id' => 6,
                'compra_id' => 10,
                'numero_lote' => 'LOTE-KTM-001',
                'precio_compra_unitario' => 12000.00,
                'precio_venta_publico' => 18500.00,
                'precio_mayorista' => 17500.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-01-01',
                'fecha_vencimiento' => null,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2025-01-02: Aceite Motul (300 unidades)
            [
                'producto_id' => 1,
                'compra_id' => 2,
                'numero_lote' => 'LOTE-MOTUL-003',
                'precio_compra_unitario' => 20.00,
                'precio_venta_publico' => 35.00,
                'precio_mayorista' => 30.00,
                'moneda' => 'PEN',
                'tipo_cambio' => null,
                'fecha_fabricacion' => '2025-01-01',
                'fecha_vencimiento' => null,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],

         
        ];

        foreach ($lotes as $lote) {
            Lote::updateOrCreate(
                $lote
            );
        }
    }
} 