<?php

namespace App\Models\Logistica;

use Illuminate\Database\Eloquent\Model;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Auth\User;
use App\Models\General\Sucursal;
use App\Models\Inventario\Ubicacion;
use App\Models\Logistica\LpnContenido;

class ContenedorLpn extends Model
{
    use LogsActivity, SoftDeletes;

    protected $table = 'contenedor_lpns';

    protected $fillable = [
        'codigo_lpn',
        'sucursal_id',
        'ubicacion_id',
        'estado',
        'tipo_lpn',
        'created_by',
        'updated_by',
    ];

    //Relaciones
    public function sucursal() { return $this->belongsTo(Sucursal::class, 'sucursal_id'); }
    public function ubicacion() { return $this->belongsTo(Ubicacion::class, 'ubicacion_id'); }
    //Auditoria
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }
    public function contenidos(){ return $this->hasMany(LpnContenido::class, 'contenedor_lpn_id');}
    
    // Auditoría (Spatie)
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Contenedor LPN');
    }

    // Método para generar código LPN
    public static function generarCodigoLpn(string $tipo): string
    {
        $prefijo = ($tipo === 'CTN') ? 'CTN' : 'LPN';
        $anio = date('Y');
        
        $ultimo = self::where('codigo_lpn', 'like', $prefijo . '-' . $anio . '-%')
            ->orderBy('codigo_lpn', 'desc')
            ->first();
        
        $numero = 1;
        if ($ultimo) {
            $partes = explode('-', $ultimo->codigo_lpn);
            $numero = (int)$partes[2] + 1;
        }
        
        return $prefijo . '-' . $anio . '-' . str_pad($numero, 5, '0', STR_PAD_LEFT);
    }

    // Scopes
    public function scopeConStock($query)
    {
        return $query->where('estado', 'CON_STOCK');
    }

    public function scopeEnTransito($query)
    {
        return $query->where('estado', 'EN_TRANSITO');
    }

    public function scopeVacio($query)
    {
        return $query->where('estado', 'VACIO');
    }
}
