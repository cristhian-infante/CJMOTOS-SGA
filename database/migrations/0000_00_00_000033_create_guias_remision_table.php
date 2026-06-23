<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('guias_remision', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transferencia_id')->nullable()->constrained('transferencias')->onDelete('cascade');
            $table->foreignId('venta_id')->nullable()->constrained('ventas')->onDelete('cascade'); 
            $table->foreignId('sucursal_origen_id')->constrained('sucursales');
            $table->foreignId('sucursal_destino_id')->nullable()->constrained('sucursales'); 
            $table->string('serie', 4);       
            $table->string('numero', 8);     
            $table->date('fecha_emision');
            $table->date('fecha_inicio_traslado');
            $table->string('ubigeo_partida', 6)->default('200101'); 
            $table->string('direccion_partida');
            $table->string('ubigeo_llegada', 6);
            $table->string('direccion_llegada');
            $table->enum('motivo_traslado', [
                '01',   // Venta
                '02',   // Compra  
                '04',   // Traslado entre establecimientos
                '08',   // Devolución
                '09',   // Traslado emisor itinerante
                '14'    // Otros
            ])->default('04')->comment('01:Venta, 02:Compra, 04:Traslado entre establecimientos, 08:Devolución, 09:Traslado emisor itinerante, 14:Otros');
            $table->enum('modalidad_transporte', ['01', '02'])->default('02')->comment('01: Público, 02: Privado');

            // Datos del Transportista (Público o Privado)
            $table->string('transportista_ruc', 11)->nullable();
            $table->string('transportista_razon_social')->nullable();
            $table->string('conductor_dni', 8)->nullable();
            $table->string('conductor_nombre')->nullable();
            $table->string('conductor_licencia')->nullable();
            $table->string('vehiculo_placa', 10)->nullable();
            
            $table->enum('estado_sunat', ['PENDIENTE', 'ACEPTADO', 'RECHAZADO'])->default('PENDIENTE');
            $table->string('descripcion_sustento')->nullable(); 
            
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            
            $table->unique(['serie', 'numero'], 'guia_remision_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('guias_remision');
    }
};
