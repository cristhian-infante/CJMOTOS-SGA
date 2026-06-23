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
        Schema::create('ubicaciones', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sucursal_id')->constrained('sucursales')->cascadeOnDelete();
            //Codigo de barras
            $table->string('codigo_barras')->unique();
            $table->string('pasillo',10);
            $table->string('rack',10);
            $table->unsignedInteger('nivel')->comment('Nivel 1: Picking/Venta, Nivel 2+: Almacenamiento/Reserva');
            $table->enum('estado', ['LIBRE', 'OCUPADO', 'RESERVADO', 'BLOQUEADO'])->default('LIBRE');
            $table->enum('tipo_almacenamiento', ['VIN', 'REPUESTOS', 'MIXTO'])->default('REPUESTOS');
            $table->integer('capacidad_volumetrica')->nullable();
            //Auditores            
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
        Schema::dropIfExists('ubicaciones');
    }
};
