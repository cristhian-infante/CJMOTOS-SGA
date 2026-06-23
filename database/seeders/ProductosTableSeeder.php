<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Inventario\Producto;
use Illuminate\Support\Str;


class ProductosTableSeeder extends Seeder
{
    public function run(): void
    {
        $productos = [
            // Repuestos
            [
                "codigo_sku" => "LUBRI-001",
                "codigo_barras" => "LUBRI-10W40S-MOT", //16 caracteres
                "nombre" => "ACEITE MOTUL 7100 10W-40 4T",
                "slug" => "aceite-motul-7100-10w-40-4t",
                "descripcion_corta" => "Aceite sintético para motos 4T",
                "descripcion_detallada" => "Aceite MOTUL 7100 10W-40 4T 1L",
                "categoria_id" => 5,
                "marca_id" => 13,
                "porcentaje_igv" => 18,
                "unidad_medida" => "unidad",
                "stock_minimo_alerta" => 2,
                "es_vehiculo" => false,
                "maneja_lote" => false,
                "imagen_principal" => "lubricante-motul7100-10w40.png",
                "esta_activo" => true,
                "created_by" => null,
                "created_at" => now(),
                "updated_at" => now(),
            ],
            [
                "codigo_sku" => "BAT-001",
                "codigo_barras" => "BAT-YUASA-12V",//17 caracteres
                "nombre" => "BATERIA YUASA 12V",
                "slug" => "bateria-yuasa-12v",
                "descripcion_corta" => "Batería YUASA 12V",
                "descripcion_detallada" => "Batería YUASA 12V",
                "categoria_id" => 6,
                "marca_id" => 18,
                "porcentaje_igv" => 18,
                "unidad_medida" => "unidad",
                "stock_minimo_alerta" => 2,
                "es_vehiculo" => false,
                "maneja_lote" => false,
                "imagen_principal" => "bateria-yuasa12v.png",
                "esta_activo" => true,
                "created_by" => null,
                "created_at" => now(),
                "updated_at" => now(),
            ],
            [
                "codigo_sku" => "FIL-001",
                "codigo_barras" => "FIL-HONDA-AIRE",
                "nombre" => "FILTRO DE AIRE HONDA",
                "slug" => "filtro-de-aire-honda",
                "descripcion_corta" => "Filtro de aire Honda",
                "descripcion_detallada" => "Filtro de aire Honda",
                "categoria_id" => 7,
                "marca_id" => 21,
                "porcentaje_igv" => 18,
                "unidad_medida" => "unidad",
                "stock_minimo_alerta" => 2,
                "es_vehiculo" => false,
                "maneja_lote" => false,
                "imagen_principal" => "filtro-de-aire-honda.png",
                "esta_activo" => true,
                "created_by" => null,
                "created_at" => now(),
                "updated_at" => now(),
            ],
            // Motos
            [
                "codigo_sku" => "MOT-001",
                "codigo_barras" => "MOT-HONDA-150",
                "nombre" => "HONDA XR 150L",
                "slug" => "honda-xr-150l",
                "descripcion_corta" => "Moto Honda XR 150L",
                "descripcion_detallada" => "HONDA XR 150L",
                "categoria_id" => 1,
                "marca_id" => 2,
                "porcentaje_igv" => 18,
                "unidad_medida" => "unidad",
                "stock_minimo_alerta" => 1,
                "es_vehiculo" => true,
                "maneja_lote" => true,
                "imagen_principal" => "honda-xr-150l.png",
                "esta_activo" => true,
                "created_by" => null,
                "created_at" => now(),
                "updated_at" => now(),
            ],
            [
                "codigo_sku" => "MOT-002",
                "codigo_barras" => "MOT-YAMAHA-150",
                "nombre" => "YAMAHA MT 15",
                "slug" => "yamaha-mt-15",
                "descripcion_corta" => "Moto Yamaha MT-15",
                "descripcion_detallada" => "YAMAHA MT 15",
                "categoria_id" => 1,
                "marca_id" => 1,
                "porcentaje_igv" => 18,
                "unidad_medida" => "unidad",
                "stock_minimo_alerta" => 1,
                "es_vehiculo" => true,
                "maneja_lote" => true,
                "imagen_principal" => "yamaha-mt-15.png",
                "esta_activo" => true,
                "created_by" => null,
                "created_at" => now(),
                "updated_at" => now(),
            ],
            [
                "codigo_sku" => "MOT-003",
                "codigo_barras" => "MOT-KTM-250",
                "nombre" => "KTM DUKE 250",
                "slug" => "ktm-duke-250",
                "descripcion_corta" => "Moto KTM Duke 250",
                "descripcion_detallada" => "KTM DUKE 250",
                "categoria_id" => 1,
                "marca_id" => 5,
                "porcentaje_igv" => 18,
                "unidad_medida" => "unidad",
                "stock_minimo_alerta" => 1,
                "es_vehiculo" => true,
                "maneja_lote" => true,
                "imagen_principal" => "ktm-duke-250.png",
                "esta_activo" => true,
                "created_by" => null,
                "created_at" => now(),
                "updated_at" => now(),
            ],
        ];

        foreach ($productos as $producto) {
            Producto::updateOrCreate(
                ['codigo_sku' => $producto['codigo_sku']],
                $producto
            );
        }
    }
}
