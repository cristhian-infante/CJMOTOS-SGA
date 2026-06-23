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
        Schema::create('ajuste_inventarios', function (Blueprint $table) {
            $table->id();
            $table->string('codigo_ajuste')->unique(); // AJ-0001
            $table->foreignId('sucursal_id')->constrained('sucursales');
            $table->foreignId('producto_id')->constrained('productos');
            
            // Si el ajuste es sobre una moto específica
            $table->foreignId('lote_id')->nullable()->constrained('lotes')->nullOnDelete();
            $table->foreignId('unidad_fisica_id')->nullable()->constrained('unidad_fisicas');

            $table->integer('cantidad_sistema'); // Lo que decía el software
            $table->integer('cantidad_fisica');  // Lo que contaste tú
            $table->integer('cantidad_ajuste');  // La diferencia (ej: -2 o +1)
            
            $table->enum('tipo_ajuste', ['INCREMENTO', 'DECREMENTO']);
            $table->enum('motivo', ['MERMA', 'ROBO', 'ERROR_CONTEO', 'DETERIORO', 'OTRO']);
            
            $table->text('observaciones')->nullable();
            $table->dateTime('fecha_ajuste');

            // Auditoría
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['codigo_ajuste', 'tipo_ajuste']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ajuste_inventarios');
    }
};
