<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Inventario\Producto;
use App\Models\Compras\Compra;
use App\Models\Inventario\ProductoStock;
use App\Models\Inventario\UnidadFisica;
use App\Models\Compras\CompraDetalle;
use App\Models\Ventas\VentaDetalle;
use App\Models\Inventario\Kardex;
use App\Models\Auth\User;
use Spatie\Activitylog\Models\Activity;
use App\Models\Logistica\LpnContenido;

class Lote extends Model
{
    use SoftDeletes, LogsActivity;

    protected $table = 'lotes';

    protected $fillable = [
        'producto_id',
        'compra_id',
        'numero_lote',
        'precio_compra_unitario',
        'precio_venta_publico',
        'precio_mayorista',
        'moneda',
        'tipo_cambio',
        'fecha_fabricacion',
        'fecha_vencimiento',
        'created_by',
        'updated_by',
        'deleted_by'
    ];

    // ========== AUDITORIA ==========
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    // ========== RELACIONES ==========

    public function producto() { return $this->belongsTo(Producto::class); }
    public function compra() { return $this->belongsTo(Compra::class); }
    public function stocks() { return $this->hasMany(ProductoStock::class); }
    public function unidadesFisicas() { return $this->hasMany(UnidadFisica::class); }
    public function compraDetalles() { return $this->hasMany(CompraDetalle::class); }
    public function ventaDetalles() { return $this->hasMany(VentaDetalle::class); }
    public function kardex() { return $this->hasMany(Kardex::class); }
    public function lpnContenidos() { return $this->hasMany(LpnContenido::class); }
    

    // ========== CONFIGURACION DE SPATIE ACTIVITYLOG ========== 
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Lotes');
    }
    
    public function tapActivity(Activity $activity, string $eventName)
    {
        $descripcion = [
            'created'      => 'ha sido creado',
            'updated'      => 'ha sido actualizado',
            'deleted'      => 'ha sido enviado a la papelera',
            'restored'     => 'ha sido restaurado',
            'forceDeleted' => 'ha sido eliminado permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "El lote " . $this->numero_lote . " " . $descripcion . ".";
    }
}