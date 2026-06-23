<?php

namespace App\Console\Commands;

use App\Models\Compras\GuiasRemision;
use App\Services\SunatSimulator;
use Illuminate\Console\Command;

class EnviarGuiasSunat extends Command
{
    protected $signature = 'sunat:enviar-guias';
    protected $description = 'Envía guías pendientes a SUNAT (simulación)';
    
    public function handle(SunatSimulator $simulator)
    {
        $guias = GuiasRemision::where('estado_sunat', 'PENDIENTE')
            ->where('created_at', '<=', now()->subMinutes(5)) // Simular procesamiento en lote
            ->get();
        
        foreach ($guias as $guia) {
            $resultado = $simulator->enviarGuia($guia);
            $this->info("Guía {$guia->serie}-{$guia->numero}: {$resultado['message']}");
        }
        
        $this->info("Procesadas: {$guias->count()} guías");
    }
}