<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Inventario\Marca;

class MarcasTableSeeder extends Seeder
{
    public function run(): void
    {
        $marcas = [
            //MARCAS DE MOTOS
            ['nombre' => 'Yamaha', 'descripcion' => 'Yamaha de todo tipo','logo' => 'yamaha.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Honda', 'descripcion' => 'Honda de todo tipo','logo' => 'honda.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Suzuki', 'descripcion' => 'Suzuki de todo tipo','logo' => 'suzuki.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Kawasaki', 'descripcion' => 'Kawasaki de todo tipo','logo' => 'kawasaki.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'KTM', 'descripcion' => 'KTM de todo tipo','logo' => 'ktm.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Ducati', 'descripcion' => 'Ducati de todo tipo','logo' => 'ducati.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'BMW', 'descripcion' => 'BMW de todo tipo','logo' => 'bmw.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'TVS', 'descripcion' => 'TVS de todo tipo','logo' => 'tvs.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Loncin', 'descripcion' => 'Loncin de todo tipo','logo' => 'loncin.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Voge', 'descripcion' => 'Voge de todo tipo','logo' => 'voge.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Zontes', 'descripcion' => 'Zontes de todo tipo','logo' => 'zontes.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'CFMoto', 'descripcion' => 'CFMoto de todo tipo','logo' => 'cfmoto.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            //MARCA DE LUBRICANTES
            ['nombre' => 'Motul', 'descripcion' => 'Motul de todo tipo','logo' => 'motul.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Castrol', 'descripcion' => 'Castrol de todo tipo','logo' => 'castrol.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Mobil', 'descripcion' => 'Mobil de todo tipo','logo' => 'mobil.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Shell', 'descripcion' => 'Shell de todo tipo','logo' => 'shell.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Repsol', 'descripcion' => 'Repsol de todo tipo','logo' => 'repsol.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            //MARCA DE BATERIAS
            ['nombre' => 'Yuasa', 'descripcion' => 'Yuasa de todo tipo','logo' => 'yuasa.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Bosch', 'descripcion' => 'Bosch de todo tipo','logo' => 'bosch.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            ['nombre' => 'Lth', 'descripcion' => 'Lth de todo tipo','logo' => 'lth.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            //MARCA DE FILTROS
            ['nombre' => 'Hiflofiltro', 'descripcion' => 'Hiflofiltro de todo tipo','logo' => 'hiflofiltro.png', 'esta_activo' => true, 'created_by' => null, 'created_at' => now(), 'updated_at' => now()],
            
        ];

        foreach ($marcas as $marca) {
            Marca::create($marca);
        }
    }
}
