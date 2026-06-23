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
        Schema::create('sucursales', function (Blueprint $table) {
            $table->id();
            $table->string('codigo', 10)->unique();
            $table->string('ruc', 11)->nullable()->unique();
            $table->string('nombre');            
            $table->string('direccion');
            $table->string('telefono')->nullable();
            $table->string('email_contacto')->nullable();
            $table->string('ciudad');
            $table->string('ubigeo',6);
            $table->boolean('esta_activo')->default(true);
            $table->boolean('es_principal')->default(false);            
            //campos de auditoria
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('updated_by')->nullable();
            $table->unsignedBigInteger('deleted_by')->nullable();
            $table->timestamps();            
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sucursals');
    }
};
