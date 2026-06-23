<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Models\Auth\User;
use App\Models\Inventario\Producto;
use App\Models\Inventario\Lote;
use App\Models\Inventario\UnidadFisica;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\General\Sucursal;

class Kardex extends Model
{
    use LogsActivity, SoftDeletes;

    protected $table = 'kardex';

    protected $fillable = [
        'producto_id',
        'sucursal_id',
        'lote_id',
        'unidad_fisica_id',
        'costo_unitario',
        'precio_operacion',
        'valor_total_movimiento',
        'tipo_movimiento',
        'cantidad',
        'stock_anterior',
        'stock_nuevo',
        'fecha_movimiento',
        'referencia_type',
        'referencia_id',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'fecha_movimiento' => 'datetime',
        'costo_unitario' => 'decimal:2',
        'precio_operacion' => 'decimal:2',
        'valor_total_movimiento' => 'decimal:2',
        'cantidad' => 'decimal:4',
        'stock_anterior' => 'decimal:4',
        'stock_nuevo' => 'decimal:4',
    ];

    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    // --- Relaciones ---
    public function producto() { return $this->belongsTo(Producto::class, 'producto_id'); }
    public function sucursal() { return $this->belongsTo(Sucursal::class, 'sucursal_id'); }
    public function lote() { return $this->belongsTo(Lote::class, 'lote_id'); }
    public function unidad_fisica() { return $this->belongsTo(UnidadFisica::class, 'unidad_fisica_id'); }
    
    // --- Auditoria ---
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    // Scopes corregidos
    public function scopeMovimientosPorSucursal($query, $sucursal_id)
    {
        return $query->where('sucursal_id', $sucursal_id)
                     ->with(['producto', 'lote', 'unidad_fisica', 'creado_por'])
                     ->orderBy('fecha_movimiento', 'desc');
    }
    
    public function scopeMovimientosPorProducto($query, $producto_id)
    {
        return $query->where('producto_id', $producto_id)
                     ->with(['sucursal', 'lote', 'unidad_fisica', 'creado_por'])
                     ->orderBy('fecha_movimiento', 'desc');
    }
    
    public function scopeMovimientosPorTipo($query, $tipo_movimiento)
    {
        return $query->where('tipo_movimiento', $tipo_movimiento)
                     ->with(['producto', 'sucursal', 'lote', 'unidad_fisica', 'creado_por'])
                     ->orderBy('fecha_movimiento', 'desc');
    }

    public function scopeStockActual($query, $producto_id, $sucursal_id)
    {
        return $query->where('producto_id', $producto_id)
                     ->where('sucursal_id', $sucursal_id)
                     ->orderBy('fecha_movimiento', 'desc')
                     ->first()
                     ?->stock_nuevo ?? 0;
    }
     
    // --- Configuracion de Spatie Activitylog ---
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Kardex');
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
        
        $productoNombre = $this->producto?->nombre ?? 'Producto no definido';
        $sucursalNombre = $this->sucursal?->nombre ?? 'Sucursal no definida';
        $loteNumero = $this->lote?->numero_lote ?? 'Sin lote';
        $nroSerieChasis = $this->unidad_fisica?->nro_serie_chasis ?? 'Sin unidad física';
        
        $activity->description = "El kardex {$productoNombre} | {$sucursalNombre} | {$loteNumero} | {$nroSerieChasis} | {$this->tipo_movimiento} {$descripcion}.";
    }
}