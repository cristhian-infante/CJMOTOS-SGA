<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Finanzas\PagosRealizado;
class PagosRealizados extends Seeder
{
    public function run(): void
    {
        $pagos_realizados = [
            ['compra_id' => 1, 'monto' => 190000.00, 'fecha_pago' => '2025-01-15 10:00:00', 'numero_transaccion' => 'TXN-8293-4710-5621','documento_referencia'=>'TXN-8293-4710-5621.png'],
            ['compra_id' => 2, 'monto' => 232000.00, 'fecha_pago' => '2025-03-01 10:00:00', 'numero_transaccion' => 'TXN-1049-9382-7401','documento_referencia'=>'TXN-1049-9382-7401.png'],
            ['compra_id' => 3, 'monto' => 245000.00, 'fecha_pago' => '2025-02-10 11:00:00', 'numero_transaccion' => 'TXN-5521-3948-2039','documento_referencia'=>'TXN-5521-3948-2039.png'],
            ['compra_id' => 4, 'monto' => 162000.00, 'fecha_pago' => '2025-03-01 11:00:00', 'numero_transaccion' => 'TXN-9930-1029-4857','documento_referencia'=>'TXN-9930-1029-4857.png'],
            ['compra_id' => 5, 'monto' => 5000.00, 'fecha_pago' => '2025-03-05 09:30:00', 'numero_transaccion' => 'TXN-4482-7710-2394','documento_referencia'=>'TXN-4482-7710-2394.png'],
            ['compra_id' => 6, 'monto' => 3750.00, 'fecha_pago' => '2025-03-10 09:30:00', 'numero_transaccion' => 'TXN-2938-4456-1029','documento_referencia'=>'TXN-2938-4456-1029.png'],
            ['compra_id' => 7, 'monto' => 8000.00, 'fecha_pago' => '2025-03-10 14:00:00', 'numero_transaccion' => 'TXN-7739-2018-5647','documento_referencia'=>'TXN-7739-2018-5647.png'],
            ['compra_id' => 8, 'monto' => 3750.00, 'fecha_pago' => '2025-03-05 09:30:00', 'numero_transaccion' => 'TXN-1203-9485-6672','documento_referencia'=>'TXN-1203-9485-6672.png'],
            ['compra_id' => 9, 'monto' => 500.00, 'fecha_pago' => '2025-03-10 10:00:00', 'numero_transaccion' => 'TXN-6647-3829-1094','documento_referencia'=>'TXN-6647-3829-1094.png'],
            ['compra_id' => 10, 'monto' => 248780.00, 'fecha_pago' => '2025-03-20 09:00:00', 'numero_transaccion' => 'TXN-3392-5561-8273','documento_referencia'=>'TXN-3392-5561-8273.png'],
            
        ];
        
        foreach ($pagos_realizados as $pago_realizado) {
            PagosRealizado::create($pago_realizado);
        }
    }
}
