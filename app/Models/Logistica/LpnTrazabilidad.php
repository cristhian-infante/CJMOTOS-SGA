<?php

namespace App\Models\Logistica;

use App\Models\Auth\User;
use App\Models\General\Sucursal;
use App\Models\Inventario\Ubicacion;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class LpnTrazabilidad extends Model
{
    use SoftDeletes;

    protected $table = 'lpn_trazabilidad';
    
    protected $fillable = [
        'contenedor_lpn_id',
        'sucursal_origen_id',
        'sucursal_destino_id',
        'transferencia_id',
        'tipo_movimiento',
        'estado_anterior',
        'estado_nuevo',
        'ubicacion_origen_id',
        'ubicacion_destino_id',
        'unidades_afectadas',
        'observaciones',
        'created_by',
        'updated_by',
        'deleted_by',
    ];

    protected $casts = [
        'unidades_afectadas' => 'array',
    ];

    // Relaciones
    public function contenedorLpn()
    {
        return $this->belongsTo(ContenedorLpn::class, 'contenedor_lpn_id');
    }

    public function sucursalOrigen()
    {
        return $this->belongsTo(Sucursal::class, 'sucursal_origen_id');
    }

    public function sucursalDestino()
    {
        return $this->belongsTo(Sucursal::class, 'sucursal_destino_id');
    }

    public function transferencia()
    {
        return $this->belongsTo(Transferencia::class, 'transferencia_id');
    }

    public function ubicacionOrigen()
    {
        return $this->belongsTo(Ubicacion::class, 'ubicacion_origen_id');
    }

    public function ubicacionDestino()
    {
        return $this->belongsTo(Ubicacion::class, 'ubicacion_destino_id');
    }

    public function creadoPor()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Scopes
    public function scopeDeLpn($query, $lpnId)
    {
        return $query->where('contenedor_lpn_id', $lpnId);
    }

    public function scopePorTipo($query, $tipo)
    {
        return $query->where('tipo_movimiento', $tipo);
    }

    public function scopeEntreFechas($query, $inicio, $fin)
    {
        return $query->whereBetween('created_at', [$inicio, $fin]);
    }
}