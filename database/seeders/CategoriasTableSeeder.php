<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Inventario\Categoria;

class CategoriasTableSeeder extends Seeder
{
    public function run(): void
    {
        $categorias = [
            ['nombre' => 'Motos', 'descripcion' => 'Motocicletas de todo tipo', 'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Scooters', 'descripcion' => 'Scooters de todo tipo', 'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Repuestos', 'descripcion' => 'Repuestos de todo tipo', 'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Accesorios', 'descripcion' => 'Accesorios de todo tipo', 'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Lubricantes', 'descripcion' => 'LUBRICANTES de todo tipo', 'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Baterias', 'descripcion' => 'BATERIAS de todo tipo', 'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Filtros', 'descripcion' => 'FILTROS de todo tipo', 'esta_activo' => true,'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
        ];

        foreach ($categorias as $categoria) {
            Categoria::create($categoria);
        }
    }
}
