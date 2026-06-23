<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Finanzas\MetodoPago;

class MetodoPadoTable extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $metodos_pago = [
           ['nombre' => 'Transferencia SWIFT', 'instrucciones' => 'Banco: Bank of China | SWIFT: BKCHCNBJXXX | Cuenta: 4402123456789012345','esta_activo'=>true],
           ['nombre' => 'Transferencia BCP Local', 'instrucciones' => 'Cuenta Soles: 191-1234567-0-12 | CCI: 00219100123456701210','esta_activo'=>true],
           ['nombre' => 'Interbancaria BBVA', 'instrucciones' => 'Cuenta Soles: 0011-0251-0200012038 | CCI: 00110251020001203846','esta_activo'=>true],
           ['nombre' => 'Interbancaria Scotiabank', 'instrucciones' => 'Cuenta Soles: 000-1500494 | CCI: 009200000150049401','esta_activo'=>true],
           ['nombre' => 'Carta de Crédito', 'instrucciones' => 'Requiere B/L original y Factura Comercial. Aval BCP.','esta_activo'=>true],
           ['nombre' => 'YAPE','esta_activo'=>true],
           ['nombre' => 'PLIN','esta_activo'=>true],
           
        ];
        
        foreach ($metodos_pago as $metodo_pago) {
            MetodoPago::create($metodo_pago);
        }
    }
}
