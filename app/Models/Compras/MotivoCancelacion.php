<?php

namespace App\Models\Compras;

use Illuminate\Database\Eloquent\Model;
use App\Models\personas\User;
use App\Models\inventario\UnidadFisica;
use App\Models\compras\OrdenesCompra;

class MotivoCancelacion extends Model
{
    protected $table = 'motivo_cancelacion';

    protected $fillable = [
        'motivo',
        'descripcion',
        'tipo',
        'requiere_comentario',
        'orden',
        'esta_activo',
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    //Auditorias
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }
    // Relaciones
    public function unidades_fisicas() { return $this->hasMany(UnidadFisica::class, 'motivo_cancelacion_id'); }
    public function ordenes_compras() { return $this->hasMany(OrdenesCompra::class, 'motivo_cancelacion_id'); }
    public function scopeActivos($query) { return $query->where('esta_activo', 1)->orderBy('orden'); }


}
