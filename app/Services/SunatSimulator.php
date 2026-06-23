<?php

namespace App\Services;

use App\Models\Compras\GuiasRemision;
use Illuminate\Support\Facades\Log;

class SunatSimulator
{
    public function enviarGuia(GuiasRemision $guia)
    {
        // Simular tiempo de procesamiento
        sleep(1);
        
        // 90% de éxito para simular comportamiento realista
        $esAceptada = rand(1, 100) <= 90;
        
        if ($esAceptada) {
            $guia->update([
                'estado_sunat' => 'ACEPTADO',
                'sunat_ticket_cdr' => 'SIM-' . date('YmdHis') . '-' . rand(1000, 9999),
                'sunat_descripcion_error' => null,
            ]);
            
            Log::info('Guía ACEPTADA (simulación)', [
                'guia_id' => $guia->id,
                'serie' => $guia->serie,
                'numero' => $guia->numero
            ]);
            
            return ['success' => true, 'message' => 'Guía aceptada por SUNAT'];
        } else {
            $errores = [
                'Error: Serie no autorizada',
                'Error: RUC del remitente no válido',
                'Error: Fecha de emisión fuera de rango',
                'Error: El número de guía ya fue emitido'
            ];
            
            $error = $errores[array_rand($errores)];
            
            $guia->update([
                'estado_sunat' => 'RECHAZADO',
                'sunat_descripcion_error' => $error,
            ]);
            
            Log::warning('Guía RECHAZADA (simulación)', [
                'guia_id' => $guia->id,
                'error' => $error
            ]);
            
            return ['success' => false, 'message' => $error];
        }
    }
    
    public function consultarCdr(GuiasRemision $guia)
    {
        // Simular consulta de constancia
        return [
            'estado' => $guia->estado_sunat,
            'mensaje' => $guia->estado_sunat === 'ACEPTADO' 
                ? 'Constancia de Recepción generada correctamente'
                : $guia->sunat_descripcion_error,
            'fecha_procesamiento' => now()->format('Y-m-d H:i:s')
        ];
    }
}