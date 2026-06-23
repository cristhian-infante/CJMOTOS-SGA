<?php

namespace App\Models\General;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\Contracts\Activity;
use Spatie\Activitylog\LogOptions;
use App\Models\Auth\User;


class Sucursal extends Model
{
    use SoftDeletes, LogsActivity;
    protected $table = 'sucursales';

    protected $fillable = [
        'codigo',
        'ruc',
        'nombre',
        'direccion',
        'telefono',
        'email_contacto',
        'ciudad',
        'ubigeo',
        'esta_activo',
        'es_principal',
        'created_by',
        'updated_by',
        'deleted_by',        
    ];

    protected $casts = [
        'esta_activo' => 'boolean',
        'es_principal' => 'boolean',
    ];

    //Auditorias
    public function creadoPor() { return $this->belongsTo(User::class, 'created_by'); }
    public function editadoPor() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminadoPor() { return $this->belongsTo(User::class, 'deleted_by'); }
    
    //Relaciones
    public function users() { return $this->hasMany(User::class); }

    //Log de Laravel
    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Sucursales');
    }
}
