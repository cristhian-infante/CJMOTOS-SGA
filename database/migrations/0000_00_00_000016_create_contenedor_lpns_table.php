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
        Schema::create('contenedor_lpns', function (Blueprint $table) {
            $table->id();
            $table->string('codigo_lpn')->unique();
            $table->foreignId('sucursal_id')->constrained('sucursales');
            $table->foreignId('ubicacion_id')->nullable()->constrained('ubicaciones'); // Gestión de "Sin Ubicar"
            $table->enum('estado', ['VACIO', 'CON_STOCK', 'EN_TRANSITO','DESPACHADO','RECIBIDO'])->default('VACIO');
            $table->enum('tipo_lpn', ['LPN', 'CTN'])->default('LPN');
            // Auditoría            
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contenedor_lpns');
    }
};
