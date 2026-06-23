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
        Schema::create('lpn_trazabilidad', function (Blueprint $table) {
                $table->id();
                
                // Relaciones principales
                $table->foreignId('contenedor_lpn_id')->constrained('contenedor_lpns')->onDelete('cascade');
                $table->foreignId('sucursal_origen_id')->nullable()->constrained('sucursales')->onDelete('set null');
                $table->foreignId('sucursal_destino_id')->nullable()->constrained('sucursales')->onDelete('set null');
                $table->foreignId('transferencia_id')->nullable()->constrained('transferencias')->onDelete('set null');
                
                // Datos del movimiento
                $table->enum('tipo_movimiento', [
                    'CREACION', 
                    'TRANSFERENCIA_SALIDA', 
                    'TRANSFERENCIA_ENTRADA', 
                    'REUBICACION', 
                    'VACIADO',
                    'ASIGNACION_UBICACION',
                    'DESPACHO',
                    'VACIADO_TOTAL',
                    'VACIADO_PARCIAL',
                    'RECEPCION_PARCIAL'
                ])->nullable();
                
                // Estados anterior y nuevo (para auditoría)
                $table->string('estado_anterior', 50)->nullable();
                $table->string('estado_nuevo', 50)->nullable();
                
                // Ubicación física dentro de la sucursal
                $table->foreignId('ubicacion_origen_id')->nullable()->constrained('ubicaciones')->onDelete('set null');
                $table->foreignId('ubicacion_destino_id')->nullable()->constrained('ubicaciones')->onDelete('set null');
                
                // Para rastrear unidades específicas (opcional)
                $table->json('unidades_afectadas')->nullable(); // Guardar IDs de unidades movidas
                
                // Metadatos
                $table->text('observaciones')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
                $table->foreignId('updated_by')->nullable()->constrained('users')->onDelete('set null');
                $table->foreignId('deleted_by')->nullable()->constrained('users')->onDelete('set null');
                
                $table->timestamps();
                $table->softDeletes();
                
                // Índices para búsquedas rápidas
                $table->index(['contenedor_lpn_id', 'tipo_movimiento']);
                $table->index(['sucursal_origen_id', 'sucursal_destino_id']);
                $table->index(['created_at']);
            });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lpn_trazabilidad');
    }
};
