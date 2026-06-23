<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Inventario\Producto;
use App\Models\Auth\User;

class Categoria extends Model
{
    use SoftDeletes, LogsActivity;

    protected $table = 'categorias';

    protected $fillable = [
        'nombre',
        'descripcion',
        'esta_activo',
        'created_by',
        'updated_by',
        'deleted_by',
    ];

    protected $casts = [
        'esta_activo' => 'boolean',
    ];

    //Auditorias
    public function creado_por() { return $this->belongsTo(User::class, 'created_by')->select('id', 'nombres', 'username'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by')->select('id', 'nombres', 'username'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by')->select('id', 'nombres', 'username'); }

    //Relaciones
    public function productos() { return $this->hasMany(Producto::class); }

    //Log de Laravel
    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Categorias');
    }

    
}
