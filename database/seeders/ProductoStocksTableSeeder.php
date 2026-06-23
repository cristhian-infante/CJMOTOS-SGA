<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Inventario\UnidadFisica;
use App\Models\Inventario\ProductoStock;

class ProductoStocksTableSeeder extends Seeder
{
    public function run(): void
    {
        // STOCKS EXACTOS como pides: 200 para repuestos, 50 para motos
        
        // ========== ACEITE MOTUL - Stock 200 en sucursal principal ==========
        ProductoStock::updateOrCreate(
            ['producto_id' => 1, 'sucursal_id' => 1, 'lote_id' => null],
            ['stock_actual' => 200, 'stock_reservado' => 5, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        
        // ========== BATERIA YUASA - Stock 200 ==========
        ProductoStock::updateOrCreate(
            ['producto_id' => 2, 'sucursal_id' => 1, 'lote_id' => null],
            ['stock_actual' => 200, 'stock_reservado' => 3, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        
        // ========== FILTRO DE AIRE - Stock 200 ==========
        ProductoStock::updateOrCreate(
            ['producto_id' => 3, 'sucursal_id' => 1, 'lote_id' => null],
            ['stock_actual' => 200, 'stock_reservado' => 2, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        
        // ========== HONDA XR150 - LOTE 1 ==========
        // Stock total 50 unidades distribuidas
        ProductoStock::updateOrCreate(
            ['producto_id' => 4, 'sucursal_id' => 1, 'lote_id' => 1],
            ['stock_actual' => 25, 'stock_reservado' => 2, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        ProductoStock::updateOrCreate(
            ['producto_id' => 4, 'sucursal_id' => 4, 'lote_id' => 1],
            ['stock_actual' => 15, 'stock_reservado' => 1, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        ProductoStock::updateOrCreate(
            ['producto_id' => 4, 'sucursal_id' => 7, 'lote_id' => 1],
            ['stock_actual' => 10, 'stock_reservado' => 0, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        
        // ========== HONDA XR150 - LOTE 2 ==========
        ProductoStock::updateOrCreate(
            ['producto_id' => 4, 'sucursal_id' => 1, 'lote_id' => 2],
            ['stock_actual' => 30, 'stock_reservado' => 1, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        ProductoStock::updateOrCreate(
            ['producto_id' => 4, 'sucursal_id' => 4, 'lote_id' => 2],
            ['stock_actual' => 20, 'stock_reservado' => 0, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        
        // ========== YAMAHA MT15 - LOTE 3 ==========
        ProductoStock::updateOrCreate(
            ['producto_id' => 5, 'sucursal_id' => 1, 'lote_id' => 3],
            ['stock_actual' => 20, 'stock_reservado' => 2, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        ProductoStock::updateOrCreate(
            ['producto_id' => 5, 'sucursal_id' => 4, 'lote_id' => 3],
            ['stock_actual' => 15, 'stock_reservado' => 1, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        ProductoStock::updateOrCreate(
            ['producto_id' => 5, 'sucursal_id' => 8, 'lote_id' => 3],
            ['stock_actual' => 15, 'stock_reservado' => 0, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        
        // ========== YAMAHA MT15 - LOTE 4 ==========
        ProductoStock::updateOrCreate(
            ['producto_id' => 5, 'sucursal_id' => 1, 'lote_id' => 4],
            ['stock_actual' => 25, 'stock_reservado' => 1, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        ProductoStock::updateOrCreate(
            ['producto_id' => 5, 'sucursal_id' => 7, 'lote_id' => 4],
            ['stock_actual' => 25, 'stock_reservado' => 0, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        
        // ========== KTM DUKE 250 - LOTE 5 ==========
        ProductoStock::updateOrCreate(
            ['producto_id' => 6, 'sucursal_id' => 1, 'lote_id' => 5],
            ['stock_actual' => 30, 'stock_reservado' => 2, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        ProductoStock::updateOrCreate(
            ['producto_id' => 6, 'sucursal_id' => 4, 'lote_id' => 5],
            ['stock_actual' => 20, 'stock_reservado' => 0, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        
        // ========== KTM DUKE 250 - LOTE 6 ==========
        ProductoStock::updateOrCreate(
            ['producto_id' => 6, 'sucursal_id' => 1, 'lote_id' => 6],
            ['stock_actual' => 25, 'stock_reservado' => 1, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
        ProductoStock::updateOrCreate(
            ['producto_id' => 6, 'sucursal_id' => 7, 'lote_id' => 6],
            ['stock_actual' => 25, 'stock_reservado' => 0, 'stock_en_transito' => 0, 'created_by' => 1, 'created_at' => now(), 'updated_at' => now()]
        );
    }
}