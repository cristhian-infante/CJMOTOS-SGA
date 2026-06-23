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
        Schema::create('clientes', function (Blueprint $table) {
            $table->id();
            $table->enum('tipo_documento', ['DNI', 'RUC', 'CE', 'PASAPORTE'])->default('DNI');
            $table->string('numero_documento', 15)->unique();
            $table->string('nombre_razon_social', 200); // Nombres si es persona, Razón Social si es empresa
            $table->string('apellido_paterno', 100)->nullable(); // Solo para personas
            $table->string('apellido_materno', 100)->nullable(); // Solo para personas         
            $table->string('correo')->nullable();
            $table->string('telefono', 20)->nullable();
            $table->string('direccion')->nullable();
            $table->string('ciudad')->nullable();            
            $table->boolean('esta_activo')->default(true);
            
            // Auditores
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('deleted_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();
            
            // OPTIMIZACIÓN: Índices separados
            $table->index('numero_documento');
            $table->index('nombre_razon_social');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('clientes');
    }
};
