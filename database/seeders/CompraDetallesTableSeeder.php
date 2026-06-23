<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Compras\CompraDetalle;

class CompraDetallesTableSeeder extends Seeder
{
    public function run(): void
    {
        $compraDetalles = [
            // OC-2026-01-01: Importación Honda XR150 (20 unidades)
            [
                'compra_id' => 1,
                'producto_id' => 4,
                'cantidad_pedida' => 20,
                'cantidad_recibida' => 20,
                'precio_unitario' => 9500.00,
                'descuento' => 0,
                'subtotal' => 190000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-02: Importación Honda XR150 (25 unidades)
            [
                'compra_id' => 2,
                'producto_id' => 4,
                'cantidad_pedida' => 25,
                'cantidad_recibida' => 25,
                'precio_unitario' => 9280.00,
                'descuento' => 0,
                'subtotal' => 232000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-02: Aceite Motul (300 unidades) - PRODUCTO GENERAL
            [
                'compra_id' => 2,
                'producto_id' => 1,
                'cantidad_pedida' => 300,
                'cantidad_recibida' => 300,
                'precio_unitario' => 20.00,
                'descuento' => 0,
                'subtotal' => 6000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-03: Importación Yamaha MT15 (25 unidades)
            [
                'compra_id' => 3,
                'producto_id' => 5,
                'cantidad_pedida' => 25,
                'cantidad_recibida' => 25,
                'precio_unitario' => 9800.00,
                'descuento' => 0,
                'subtotal' => 245000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-04: Importación Yamaha MT15 (18 unidades)
            [
                'compra_id' => 4,
                'producto_id' => 5,
                'cantidad_pedida' => 18,
                'cantidad_recibida' => 18,
                'precio_unitario' => 9000.00,
                'descuento' => 0,
                'subtotal' => 162000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-05: Aceite Motul (200 unidades) - PRODUCTO GENERAL
            [
                'compra_id' => 5,
                'producto_id' => 1,
                'cantidad_pedida' => 200,
                'cantidad_recibida' => 200,
                'precio_unitario' => 25.00,
                'descuento' => 0,
                'subtotal' => 5000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-06: Aceite Motul (150 unidades) - PRODUCTO GENERAL
            [
                'compra_id' => 6,
                'producto_id' => 1,
                'cantidad_pedida' => 150,
                'cantidad_recibida' => 150,
                'precio_unitario' => 25.00,
                'descuento' => 0,
                'subtotal' => 3750.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-07: Baterías Yuasa (100 unidades) - PRODUCTO GENERAL
            [
                'compra_id' => 7,
                'producto_id' => 2,
                'cantidad_pedida' => 100,
                'cantidad_recibida' => 100,
                'precio_unitario' => 80.00,
                'descuento' => 0,
                'subtotal' => 8000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-08: Baterías Yuasa (50 unidades) - PRODUCTO GENERAL
            [
                'compra_id' => 8,
                'producto_id' => 2,
                'cantidad_pedida' => 50,
                'cantidad_recibida' => 50,
                'precio_unitario' => 75.00,
                'descuento' => 0,
                'subtotal' => 3750.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-09: Filtros de Aire (100 unidades) - PRODUCTO GENERAL
            [
                'compra_id' => 9,
                'producto_id' => 3,
                'cantidad_pedida' => 100,
                'cantidad_recibida' => 100,
                'precio_unitario' => 5.00,
                'descuento' => 0,
                'subtotal' => 500.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            // OC-2026-01-10: KTM Duke 250 (18 unidades)
            [
                'compra_id' => 10,
                'producto_id' => 6,
                'cantidad_pedida' => 18,
                'cantidad_recibida' => 18,
                'precio_unitario' => 12000.00,
                'descuento' => 0,
                'subtotal' => 216000.00,
                'created_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($compraDetalles as $compraDetalle) {
            CompraDetalle::updateOrCreate(
                [
                    'compra_id' => $compraDetalle['compra_id'],
                    'producto_id' => $compraDetalle['producto_id'],
                ],
                $compraDetalle
            );
        }
    }
}