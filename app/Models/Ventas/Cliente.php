<?php

namespace App\Models\Ventas;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Models\Auth\User;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;


class Cliente extends Model
{

    use SoftDeletes, LogsActivity;

    protected $table = 'clientes';

    protected $fillable = [
        'tipo_documento',
        'numero_documento',
        'nombre_razon_social',
        'apellido_paterno',
        'apellido_materno',
        'correo',
        'telefono',
        'direccion',
        'ciudad',
        'esta_activo',
        'created_by',
        'updated_by',
        'deleted_by',
    ];

    //Auditorias
    public function creado_por()   { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }


    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];


    // --- Métodos Helper ---    
     public function getNombreCompletoAttribute(): string
    {
        if ($this->tipo_documento === 'RUC') {
            return $this->nombre_razon_social;
        }

        return trim(implode(' ', array_filter([
            $this->nombre_razon_social,
            $this->apellido_paterno,
            $this->apellido_materno,
        ])));
    }
    
    public function getNombreCompletoFormateadoAttribute()
    {
        if ($this->tipo_documento === 'RUC') {
            return $this->nombre_razon_social;
        }
        return sprintf(
            "%s %s %s (%s)",
            $this->nombre_razon_social,
            $this->apellido_paterno,
            $this->apellido_materno,
            $this->numero_documento
        );
    }
    
    public function getTipoDocumentoFormateadoAttribute()
    {
        $mapa = [
            'DNI' => 'DNI',
            'RUC' => 'RUC',
            'CE'  => 'Carnet Ext.',
            'PASAPORTE' => 'Pasaporte'
        ];
        return $mapa[$this->tipo_documento] ?? $this->tipo_documento;
    }

    public function getEstaActivoBadgeAttribute()
    {
        $clases = [
            true => '<span class="badge bg-success">Activo</span>',
            false => '<span class="badge bg-danger">Inactivo</span>'
        ];
        return $clases[$this->esta_activo] ?? '';
    }

    public function esClienteEmpresa()
    {
        return $this->tipo_documento === 'RUC';
    }

    public function esClienteNatural()
    {
        return $this->tipo_documento === 'DNI' || $this->tipo_documento === 'CE';
    }

    public function esClienteExtranjero()
    {
        return $this->tipo_documento === 'PASAPORTE' || $this->pais_residencia !== 'PE';
    }

    public function getEstadoForHumansAttribute()
    {
        $mapa = [
            true => 'Activo',
            false => 'Inactivo'
        ];
        return $mapa[$this->esta_activo] ?? 'Desconocido';
    }

    public function getDocumentoFormattedAttribute()
    {
        return sprintf(
            "%s: %s",
            $this->tipo_documento,
            $this->numero_documento
        );
    }

    public function getNombreCompletoDocumentoAttribute()
    {
        return sprintf(
            "%s (%s)",
            $this->nombre_completo,
            $this->numero_documento
        );
    }

    public function getNombreCompletoDocumentoFormattedAttribute()
    {
        return sprintf(
            "%s (%s)",
            $this->nombre_completo_formateado,
            $this->numero_documento
        );
    }

    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $descripciones = [
        'created'      => 'ha sido creado',
        'updated'      => 'ha sido actualizado',
        'deleted'      => 'ha sido enviado a la papelera',
        'restored'     => 'ha sido restaurado',
        'forceDeleted' => 'ha sido eliminado permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "El cliente " . $this->nombre_completo . " " . $descripcion . ".";
    }

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Clientes');
    }
}
